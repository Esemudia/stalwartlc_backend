"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ClientsController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientsController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const client_schema_1 = require("./schemas/client.schema");
const email_service_1 = require("../communications/email.service");
const auth_service_1 = require("../auth/auth.service");
const public_decorator_1 = require("../auth/public.decorator");
const request_context_1 = require("../auth/request-context");
let ClientsController = ClientsController_1 = class ClientsController {
    clientModel;
    emailService;
    authService;
    logger = new common_1.Logger(ClientsController_1.name);
    constructor(clientModel, emailService, authService) {
        this.clientModel = clientModel;
        this.emailService = emailService;
        this.authService = authService;
    }
    sanitizeClient(doc) {
        if (!doc)
            return null;
        const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
        const hasPassword = Boolean(obj.passwordHash);
        delete obj.passwordHash;
        delete obj.resetPasswordTokenHash;
        delete obj.resetPasswordExpiresAt;
        return { ...obj, hasPassword };
    }
    hashResetCode(code) {
        return crypto.createHash('sha256').update(code.trim()).digest('hex');
    }
    isAdminRole(role) {
        const normalized = (role || '').toLowerCase().trim();
        return ['super_admin', 'superadmin', 'admin', 'managing_partner', 'exec_secretary'].includes(normalized);
    }
    findClientByEmailInsensitive(email) {
        const escaped = email.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return this.clientModel.findOne({ email: new RegExp(`^${escaped}$`, 'i') }).exec();
    }
    normalizeAddress(dto) {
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
    async create(createClientDto, req) {
        const userRole = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(userRole) || (0, request_context_1.isExternalRole)(userRole) || userRole === 'auditor') {
            throw new common_1.ForbiddenException('You do not have permission to register clients.');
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
        if (req?.user?.userId && mongoose_2.Types.ObjectId.isValid(req.user.userId)) {
            payload.createdBy = new mongoose_2.Types.ObjectId(req.user.userId);
        }
        const createdClient = new this.clientModel(payload);
        const saved = await createdClient.save();
        return this.sanitizeClient(saved);
    }
    async findAll(req) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        if ((0, request_context_1.isExternalRole)(role)) {
            return [];
        }
        if ((0, request_context_1.isClientRole)(role) && authUser?.clientId) {
            const own = await this.clientModel.findById(authUser.clientId).exec();
            return own ? [this.sanitizeClient(own)] : [];
        }
        const clients = await this.clientModel.find().exec();
        return clients.map(c => this.sanitizeClient(c));
    }
    async loginClient(credentials) {
        const email = (credentials?.email || '').trim();
        const secret = (credentials?.password || credentials?.clientNumber || '').trim();
        if (!email || !secret) {
            throw new common_1.UnauthorizedException('Email and password (or client number) are required.');
        }
        const client = await this.findClientByEmailInsensitive(email);
        if (!client) {
            throw new common_1.UnauthorizedException('Invalid email or password.');
        }
        if (client.passwordHash) {
            const isMatch = await bcrypt.compare(secret, client.passwordHash);
            if (!isMatch) {
                throw new common_1.UnauthorizedException('Invalid email or password.');
            }
        }
        else {
            if ((client.clientNumber || '').trim().toLowerCase() !== secret.toLowerCase()) {
                throw new common_1.UnauthorizedException('Invalid email or client number.');
            }
        }
        if (client.twoFactorEnabled) {
            return this.authService.issueClientMfaChallenge(client);
        }
        const access_token = await this.authService.issueClientToken(client);
        return { ...this.sanitizeClient(client), access_token };
    }
    async forgotPassword(body) {
        const email = (body?.email || '').trim();
        if (!email) {
            throw new common_1.BadRequestException('Please provide your registered email address.');
        }
        const client = await this.findClientByEmailInsensitive(email);
        if (!client) {
            return {
                success: true,
                message: 'If an account is registered with that email, a 6-digit password reset code has been sent.',
            };
        }
        const resetCode = crypto.randomInt(100000, 1000000).toString();
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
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
            this.logger.warn(`SMTP not configured — generated client password reset code for ${client.email}: ${resetCode} (expires ${expiresAt.toISOString()})`);
        }
        return {
            success: true,
            emailStatus: emailResult.status,
            expiresInMinutes: 15,
            message: emailResult.delivered
                ? 'A 6-digit password reset code has been sent to your registered email address.'
                : emailResult.status === 'not_configured'
                    ? 'Reset code generated, but SMTP email transport is not configured on the server yet. Please contact firm administration or configure SMTP in backend/.env.'
                    : 'Reset code generated, but email delivery encountered an error. Please try again or contact firm administration.',
        };
    }
    async resetPassword(body) {
        const email = (body?.email || '').trim();
        const code = (body?.code || '').trim();
        const newPassword = (body?.newPassword || '').toString();
        if (!email || !code) {
            throw new common_1.BadRequestException('Email address and 6-digit verification code are required.');
        }
        if (!newPassword || newPassword.length < 6) {
            throw new common_1.BadRequestException('New password must be at least 6 characters long.');
        }
        const client = await this.findClientByEmailInsensitive(email);
        if (!client || !client.resetPasswordTokenHash || !client.resetPasswordExpiresAt) {
            throw new common_1.BadRequestException('Invalid or expired password reset code.');
        }
        if (new Date(client.resetPasswordExpiresAt).getTime() < Date.now()) {
            client.resetPasswordTokenHash = undefined;
            client.resetPasswordExpiresAt = undefined;
            await client.save();
            throw new common_1.BadRequestException('This password reset code has expired. Please request a new code.');
        }
        const incomingHash = Buffer.from(this.hashResetCode(code), 'hex');
        const storedHash = Buffer.from(client.resetPasswordTokenHash, 'hex');
        const isValid = incomingHash.length === storedHash.length &&
            crypto.timingSafeEqual(incomingHash, storedHash);
        if (!isValid) {
            throw new common_1.BadRequestException('Invalid password reset verification code.');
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
    async changePassword(id, body, headerRole, req) {
        const authUser = req?.user;
        const callerRole = (0, request_context_1.normalizeRole)(authUser?.role || headerRole);
        if ((0, request_context_1.isClientRole)(callerRole) && authUser?.clientId && authUser.clientId !== id) {
            throw new common_1.ForbiddenException('You can only change your own password.');
        }
        const newPassword = (body?.newPassword || '').toString();
        if (!newPassword || newPassword.length < 6) {
            throw new common_1.BadRequestException('New password must be at least 6 characters long.');
        }
        const client = await this.clientModel.findById(id).exec();
        if (!client) {
            throw new common_1.NotFoundException('Client account not found.');
        }
        if (!(0, request_context_1.isAdminRole)(callerRole)) {
            const currentSecret = (body?.currentPassword || '').trim();
            if (!currentSecret) {
                throw new common_1.BadRequestException(client.passwordHash
                    ? 'Current password is required.'
                    : 'Your Client Number is required to set your initial password.');
            }
            if (client.passwordHash) {
                const isMatch = await bcrypt.compare(currentSecret, client.passwordHash);
                if (!isMatch) {
                    throw new common_1.BadRequestException('Current password is incorrect.');
                }
            }
            else if ((client.clientNumber || '').trim().toLowerCase() !== currentSecret.toLowerCase()) {
                throw new common_1.BadRequestException('Client Number does not match your account.');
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
    async findOne(id, req) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        if ((0, request_context_1.isExternalRole)(role)) {
            throw new common_1.ForbiddenException('External partners cannot access client directory records.');
        }
        if ((0, request_context_1.isClientRole)(role) && authUser?.clientId && authUser.clientId !== id) {
            throw new common_1.ForbiddenException('You can only view your own client profile.');
        }
        const client = await this.clientModel.findById(id).exec();
        return this.sanitizeClient(client);
    }
    async update(id, updateClientDto, req) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        if ((0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('You do not have permission to modify client profiles.');
        }
        if ((0, request_context_1.isClientRole)(role) && authUser?.clientId && authUser.clientId !== id) {
            throw new common_1.ForbiddenException('You can only update your own client profile.');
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
    async archive(id, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if (!(0, request_context_1.isAdminRole)(role)) {
            throw new common_1.ForbiddenException('Only administrators can archive clients.');
        }
        const updated = await this.clientModel
            .findByIdAndUpdate(id, { status: 'archived' }, { new: true })
            .exec();
        return this.sanitizeClient(updated);
    }
    async remove(id, req) {
        if (!(0, request_context_1.isSuperAdminRole)(req?.user?.role)) {
            throw new common_1.ForbiddenException('Only Super Administrators can permanently delete clients.');
        }
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid client identifier.');
        }
        const deleted = await this.clientModel.findByIdAndDelete(id).exec();
        if (!deleted) {
            throw new common_1.NotFoundException('Client account not found.');
        }
        return {
            success: true,
            message: 'Client permanently deleted.',
            id: String(deleted._id),
        };
    }
};
exports.ClientsController = ClientsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "findAll", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "loginClient", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('forgot-password'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "forgotPassword", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('reset-password'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "resetPassword", null);
__decorate([
    (0, common_1.Post)(':id/change-password'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, Object]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "changePassword", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/archive'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "archive", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ClientsController.prototype, "remove", null);
exports.ClientsController = ClientsController = ClientsController_1 = __decorate([
    (0, common_1.Controller)('api/v1/clients'),
    __param(0, (0, mongoose_1.InjectModel)(client_schema_1.Client.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        email_service_1.EmailService,
        auth_service_1.AuthService])
], ClientsController);
//# sourceMappingURL=clients.controller.js.map