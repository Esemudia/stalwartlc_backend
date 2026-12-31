import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Delete,
    Param,
    Headers,
    UnauthorizedException,
    BadRequestException,
    NotFoundException,
    ForbiddenException,
    Req,
    Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { Client } from './schemas/client.schema';
import { EmailService } from '../communications/email.service';
import { AuthService } from '../auth/auth.service';
import { Public } from '../auth/public.decorator';
import { isAdminRole as checkAdminRole, isSuperAdminRole, isClientRole, isExternalRole, normalizeRole } from '../auth/request-context';

@Controller('api/v1/clients')
export class ClientsController {
    private readonly logger = new Logger(ClientsController.name);

    constructor(
        @InjectModel(Client.name) private clientModel: Model<Client>,
        private readonly emailService: EmailService,
        private readonly authService: AuthService,
    ) { }

    private sanitizeClient(doc: any) {
        if (!doc) return null;
        const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
        const hasPassword = Boolean(obj.passwordHash);
        delete obj.passwordHash;
        delete obj.resetPasswordTokenHash;
        delete obj.resetPasswordExpiresAt;
        return { ...obj, hasPassword };
    }

    private hashResetCode(code: string): string {
        return crypto.createHash('sha256').update(code.trim()).digest('hex');
    }

    private isAdminRole(role?: string): boolean {
        const normalized = (role || '').toLowerCase().trim();
        return ['super_admin', 'superadmin', 'admin', 'managing_partner', 'exec_secretary'].includes(
            normalized,
        );
    }

    private findClientByEmailInsensitive(email: string) {
        const escaped = email.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return this.clientModel.findOne({ email: new RegExp(`^${escaped}$`, 'i') }).exec();
    }

    private normalizeAddress(dto: any) {
        if (dto?.address && typeof dto.address === 'object') {
            return {
                street: String(dto.address.street || '').trim(),
                city: String(dto.address.city || '').trim(),
                state: String(dto.address.state || '').trim(),
                country: String(dto.address.country || '').trim(),
            };
        }
        const raw = dto?.physicalAddress || (typeof dto?.address === 'string' ? dto.address : '');
        if (raw && String(raw).trim()) {
            return {
                street: String(raw).trim(),
                city: String(dto?.city || '').trim(),
                state: String(dto?.state || '').trim(),
                country: String(dto?.country || '').trim(),
            };
        }
        return undefined;
    }

    @Post()
    async create(@Body() createClientDto: any, @Req() req: any) {
        const userRole = normalizeRole(req?.user?.role);
        if (isClientRole(userRole) || isExternalRole(userRole) || userRole === 'auditor') {
            throw new ForbiddenException('You do not have permission to register clients.');
        }
        const payload = { ...createClientDto };
        if (payload.email) {
            payload.email = String(payload.email).trim().toLowerCase();
        }
        const normalizedAddress = this.normalizeAddress(payload);
        if (normalizedAddress) {
            payload.address = normalizedAddress;
        }
        if (payload.password) {
            payload.passwordHash = await bcrypt.hash(String(payload.password), 10);
            payload.passwordUpdatedAt = new Date();
            delete payload.password;
        }
        if (req?.user?.userId && Types.ObjectId.isValid(req.user.userId)) {
            payload.createdBy = new Types.ObjectId(req.user.userId);
        }
        const createdClient = new this.clientModel(payload);
        const saved = await createdClient.save();
        return this.sanitizeClient(saved);
    }

    @Get()
    async findAll(@Req() req: any) {
        const authUser = req?.user;
        const role = normalizeRole(authUser?.role);
        if (isExternalRole(role)) {
            return [];
        }
        if (isClientRole(role) && authUser?.clientId) {
            const own = await this.clientModel.findById(authUser.clientId).exec();
            return own ? [this.sanitizeClient(own)] : [];
        }
        const clients = await this.clientModel.find().exec();
        return clients.map(c => this.sanitizeClient(c));
    }

    @Public()
    @Post('login')
    async loginClient(
        @Body() credentials: { email: string; password?: string; clientNumber?: string },
    ) {
        const email = (credentials?.email || '').trim();
        const secret = (credentials?.password || credentials?.clientNumber || '').trim();

        if (!email || !secret) {
            throw new UnauthorizedException('Email and password (or client number) are required.');
        }

        const client = await this.findClientByEmailInsensitive(email);
        if (!client) {
            throw new UnauthorizedException('Invalid email or password.');
        }

        if (client.passwordHash) {
            const isMatch = await bcrypt.compare(secret, client.passwordHash);
            if (!isMatch) {
                throw new UnauthorizedException('Invalid email or password.');
            }
        } else {
            // Backward-compatible initial sign-in using assigned Client Number until client sets a password
            if ((client.clientNumber || '').trim().toLowerCase() !== secret.toLowerCase()) {
                throw new UnauthorizedException('Invalid email or client number.');
            }
        }

        if (client.twoFactorEnabled) {
            return this.authService.issueClientMfaChallenge(client);
        }

        const access_token = await this.authService.issueClientToken(client);
        return { ...this.sanitizeClient(client), access_token };
    }

    @Public()
    @Post('forgot-password')
    async forgotPassword(@Body() body: { email?: string }) {
        const email = (body?.email || '').trim();
        if (!email) {
            throw new BadRequestException('Please provide your registered email address.');
        }

        const client = await this.findClientByEmailInsensitive(email);
        if (!client) {
            // Return generic response to prevent account enumeration
            return {
                success: true,
                message:
                    'If an account is registered with that email, a 6-digit password reset code has been sent.',
            };
        }

        const resetCode = crypto.randomInt(100000, 1000000).toString();
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

        client.resetPasswordTokenHash = this.hashResetCode(resetCode);
        client.resetPasswordExpiresAt = expiresAt;
        await client.save();

        const isCorp = (client.type || '').toLowerCase() === 'corporate';
        const clientName = isCorp
            ? client.companyName || 'Valued Client'
            : `${client.firstName || ''} ${client.lastName || ''}`.trim() || 'Valued Client';

        const emailResult = await this.emailService.sendEmail({
            to: client.email,
            subject: 'Stalwart Law Consult — Client Portal Password Reset Code',
            clientName,
            senderName: 'Stalwart Law Consult Security',
            senderRole: 'security',
            body: `We received a request to reset the password for your Stalwart Law Consult Client Portal account.\n\nYour 6-digit password reset verification code is:\n\n${resetCode}\n\nThis code expires in 15 minutes. Enter it on the Client Portal password reset screen to set your new password.\n\nIf you did not request a password reset, please ignore this email or contact our chambers immediately.`,
        });

        if (emailResult.status === 'not_configured') {
            this.logger.warn(
                `SMTP not configured — generated client password reset code for ${client.email}: ${resetCode} (expires ${expiresAt.toISOString()})`,
            );
        }

        return {
            success: true,
            emailStatus: emailResult.status,
            expiresInMinutes: 15,
            message:
                emailResult.delivered
                    ? 'A 6-digit password reset code has been sent to your registered email address.'
                    : emailResult.status === 'not_configured'
                      ? 'Reset code generated, but SMTP email transport is not configured on the server yet. Please contact firm administration or configure SMTP in backend/.env.'
                      : 'Reset code generated, but email delivery encountered an error. Please try again or contact firm administration.',
        };
    }

    @Public()
    @Post('reset-password')
    async resetPassword(
        @Body() body: { email?: string; code?: string; newPassword?: string },
    ) {
        const email = (body?.email || '').trim();
        const code = (body?.code || '').trim();
        const newPassword = (body?.newPassword || '').toString();

        if (!email || !code) {
            throw new BadRequestException('Email address and 6-digit verification code are required.');
        }
        if (!newPassword || newPassword.length < 6) {
            throw new BadRequestException('New password must be at least 6 characters long.');
        }

        const client = await this.findClientByEmailInsensitive(email);
        if (!client || !client.resetPasswordTokenHash || !client.resetPasswordExpiresAt) {
            throw new BadRequestException('Invalid or expired password reset code.');
        }

        if (new Date(client.resetPasswordExpiresAt).getTime() < Date.now()) {
            client.resetPasswordTokenHash = undefined;
            client.resetPasswordExpiresAt = undefined;
            await client.save();
            throw new BadRequestException(
                'This password reset code has expired. Please request a new code.',
            );
        }

        const incomingHash = Buffer.from(this.hashResetCode(code), 'hex');
        const storedHash = Buffer.from(client.resetPasswordTokenHash, 'hex');
        const isValid =
            incomingHash.length === storedHash.length &&
            crypto.timingSafeEqual(incomingHash, storedHash);

        if (!isValid) {
            throw new BadRequestException('Invalid password reset verification code.');
        }

        client.passwordHash = await bcrypt.hash(newPassword, 10);
        client.passwordUpdatedAt = new Date();
        client.resetPasswordTokenHash = undefined;
        client.resetPasswordExpiresAt = undefined;
        await client.save();

        return {
            success: true,
            message: 'Your password has been reset successfully. You can now sign in with your new password.',
        };
    }

    @Post(':id/change-password')
    async changePassword(
        @Param('id') id: string,
        @Body() body: { currentPassword?: string; newPassword?: string },
        @Headers('x-user-role') headerRole?: string,
        @Req() req?: any,
    ) {
        const authUser = req?.user;
        const callerRole = normalizeRole(authUser?.role || headerRole);
        if (isClientRole(callerRole) && authUser?.clientId && authUser.clientId !== id) {
            throw new ForbiddenException('You can only change your own password.');
        }
        const newPassword = (body?.newPassword || '').toString();
        if (!newPassword || newPassword.length < 6) {
            throw new BadRequestException('New password must be at least 6 characters long.');
        }

        const client = await this.clientModel.findById(id).exec();
        if (!client) {
            throw new NotFoundException('Client account not found.');
        }

        if (!checkAdminRole(callerRole)) {
            const currentSecret = (body?.currentPassword || '').trim();
            if (!currentSecret) {
                throw new BadRequestException(
                    client.passwordHash
                        ? 'Current password is required.'
                        : 'Your Client Number is required to set your initial password.',
                );
            }

            if (client.passwordHash) {
                const isMatch = await bcrypt.compare(currentSecret, client.passwordHash);
                if (!isMatch) {
                    throw new BadRequestException('Current password is incorrect.');
                }
            } else if (
                (client.clientNumber || '').trim().toLowerCase() !== currentSecret.toLowerCase()
            ) {
                throw new BadRequestException('Client Number does not match your account.');
            }
        }

        client.passwordHash = await bcrypt.hash(newPassword, 10);
        client.passwordUpdatedAt = new Date();
        client.resetPasswordTokenHash = undefined;
        client.resetPasswordExpiresAt = undefined;
        await client.save();

        return {
            success: true,
            message: 'Password updated successfully.',
            passwordUpdatedAt: client.passwordUpdatedAt,
            hasPassword: true,
        };
    }

    @Get(':id')
    async findOne(@Param('id') id: string, @Req() req: any) {
        const authUser = req?.user;
        const role = normalizeRole(authUser?.role);
        if (isExternalRole(role)) {
            throw new ForbiddenException('External partners cannot access client directory records.');
        }
        if (isClientRole(role) && authUser?.clientId && authUser.clientId !== id) {
            throw new ForbiddenException('You can only view your own client profile.');
        }
        const client = await this.clientModel.findById(id).exec();
        return this.sanitizeClient(client);
    }

    @Patch(':id')
    async update(@Param('id') id: string, @Body() updateClientDto: any, @Req() req: any) {
        const authUser = req?.user;
        const role = normalizeRole(authUser?.role);
        if (isExternalRole(role) || role === 'auditor') {
            throw new ForbiddenException('You do not have permission to modify client profiles.');
        }
        if (isClientRole(role) && authUser?.clientId && authUser.clientId !== id) {
            throw new ForbiddenException('You can only update your own client profile.');
        }
        const payload = { ...updateClientDto };
        delete payload.passwordHash;
        delete payload.resetPasswordTokenHash;
        delete payload.resetPasswordExpiresAt;
        if (payload.password) {
            payload.passwordHash = await bcrypt.hash(String(payload.password), 10);
            payload.passwordUpdatedAt = new Date();
            delete payload.password;
        }
        const updated = await this.clientModel
            .findByIdAndUpdate(id, payload, { new: true })
            .exec();
        return this.sanitizeClient(updated);
    }

    @Post(':id/archive')
    async archive(@Param('id') id: string, @Req() req: any) {
        const role = normalizeRole(req?.user?.role);
        if (!checkAdminRole(role)) {
            throw new ForbiddenException('Only administrators can archive clients.');
        }
        const updated = await this.clientModel
            .findByIdAndUpdate(id, { status: 'archived' }, { new: true })
            .exec();
        return this.sanitizeClient(updated);
    }

    @Delete(':id')
    async remove(@Param('id') id: string, @Req() req: any) {
        if (!isSuperAdminRole(req?.user?.role)) {
            throw new ForbiddenException('Only Super Administrators can permanently delete clients.');
        }
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid client identifier.');
        }
        const deleted = await this.clientModel.findByIdAndDelete(id).exec();
        if (!deleted) {
            throw new NotFoundException('Client account not found.');
        }
        return {
            success: true,
            message: 'Client permanently deleted.',
            id: String(deleted._id),
        };
    }
}
