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
var AuthService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const users_service_1 = require("../users/users.service");
const user_schema_1 = require("../users/schemas/user.schema");
const client_schema_1 = require("../clients/schemas/client.schema");
const email_service_1 = require("../communications/email.service");
const request_context_1 = require("./request-context");
let AuthService = AuthService_1 = class AuthService {
    usersService;
    jwtService;
    emailService;
    userModel;
    clientModel;
    logger = new common_1.Logger(AuthService_1.name);
    constructor(usersService, jwtService, emailService, userModel, clientModel) {
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.emailService = emailService;
        this.userModel = userModel;
        this.clientModel = clientModel;
    }
    hashOtp(code) {
        return crypto.createHash('sha256').update(code.trim()).digest('hex');
    }
    async validateUser(email, pass) {
        const user = await this.usersService.findByEmail(email);
        if (!user) {
            this.logger.warn(`Login failed: no user found for ${email}`);
            return null;
        }
        if ((user.status || 'active').toLowerCase() !== 'active') {
            throw new common_1.UnauthorizedException('Account is suspended or inactive.');
        }
        if (user.offboardedAt && new Date(user.offboardedAt).getTime() <= Date.now()) {
            throw new common_1.UnauthorizedException('Your access has been offboarded and revoked.');
        }
        if (user.accessExpiresAt && new Date(user.accessExpiresAt).getTime() <= Date.now()) {
            throw new common_1.UnauthorizedException('Your portal access has expired.');
        }
        if (await bcrypt.compare(pass, user.passwordHash)) {
            const result = user.toObject();
            delete result.passwordHash;
            return result;
        }
        this.logger.warn(`Login failed: password mismatch for ${email}`);
        return null;
    }
    buildUserSessionResponse(user) {
        const role = (0, request_context_1.normalizeRole)(user.role);
        const tokenVersion = user.tokenVersion ?? 1;
        const payload = {
            email: user.email,
            sub: String(user._id),
            role,
            accountType: user.organisationId ? 'external' : 'user',
            organisationId: user.organisationId ? String(user.organisationId) : undefined,
            tokenVersion,
        };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: user._id,
                name: user.firstName ? `${user.firstName} ${user.lastName}` : user.email,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role,
                avatarUrl: user.avatarUrl,
                phone: user.phone,
                title: user.title,
                department: user.department,
                barNumber: user.barNumber,
                bio: user.bio,
                twoFactorEnabled: Boolean(user.twoFactorEnabled),
                organisationId: user.organisationId ? String(user.organisationId) : undefined,
                accessExpiresAt: user.accessExpiresAt,
            },
        };
    }
    async login(user) {
        if (user.twoFactorEnabled) {
            const otp = crypto.randomInt(100000, 1000000).toString();
            const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
            await this.userModel.findByIdAndUpdate(user._id, {
                mfaOtpHash: this.hashOtp(otp),
                mfaOtpExpiresAt: expiresAt,
            });
            const emailRes = await this.emailService.sendEmail({
                to: user.email,
                subject: 'Stalwart Law Consult — Verification Code (MFA)',
                clientName: user.firstName ? `${user.firstName} ${user.lastName}` : user.email,
                senderName: 'Stalwart Law Consult Security',
                senderRole: 'security',
                body: `Your 6-digit login verification code is:\n\n${otp}\n\nThis code expires in 10 minutes.`,
            });
            if (emailRes.status === 'not_configured') {
                this.logger.warn(`SMTP not configured — MFA OTP for ${user.email}: ${otp}`);
            }
            const mfaToken = this.jwtService.sign({
                sub: String(user._id),
                email: user.email,
                accountType: user.organisationId ? 'external' : 'user',
                mfaPending: true,
            }, { expiresIn: '10m' });
            return {
                mfaRequired: true,
                mfaToken,
                method: user.mfaMethod || 'email_otp',
                emailStatus: emailRes.status,
            };
        }
        await this.userModel.findByIdAndUpdate(user._id, { lastLoginAt: new Date() });
        return this.buildUserSessionResponse(user);
    }
    async issueClientToken(client) {
        const tokenVersion = client.tokenVersion ?? 1;
        const payload = {
            email: client.email,
            sub: String(client._id),
            role: 'client',
            accountType: 'client',
            clientId: String(client._id),
            tokenVersion,
        };
        await this.clientModel.findByIdAndUpdate(client._id, { lastLoginAt: new Date() });
        return this.jwtService.sign(payload);
    }
    async issueClientMfaChallenge(client) {
        const otp = crypto.randomInt(100000, 1000000).toString();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
        await this.clientModel.findByIdAndUpdate(client._id, {
            mfaOtpHash: this.hashOtp(otp),
            mfaOtpExpiresAt: expiresAt,
        });
        const isCorp = (client.type || '').toLowerCase() === 'corporate';
        const clientName = isCorp
            ? client.companyName || 'Valued Client'
            : `${client.firstName || ''} ${client.lastName || ''}`.trim() || 'Valued Client';
        const emailRes = await this.emailService.sendEmail({
            to: client.email,
            subject: 'Stalwart Law Consult — Client Portal MFA Code',
            clientName,
            senderName: 'Stalwart Law Consult Security',
            senderRole: 'security',
            body: `Your 6-digit Client Portal verification code is:\n\n${otp}\n\nThis code expires in 10 minutes.`,
        });
        if (emailRes.status === 'not_configured') {
            this.logger.warn(`SMTP not configured — Client MFA OTP for ${client.email}: ${otp}`);
        }
        const mfaToken = this.jwtService.sign({
            sub: String(client._id),
            email: client.email,
            accountType: 'client',
            mfaPending: true,
        }, { expiresIn: '10m' });
        return {
            mfaRequired: true,
            mfaToken,
            method: client.mfaMethod || 'email_otp',
            emailStatus: emailRes.status,
        };
    }
    async verifyMfaOtp(mfaToken, code) {
        if (!mfaToken || !code?.trim()) {
            throw new common_1.BadRequestException('MFA token and 6-digit verification code are required.');
        }
        let decoded;
        try {
            decoded = this.jwtService.verify(mfaToken);
        }
        catch {
            throw new common_1.UnauthorizedException('MFA session expired. Please sign in again.');
        }
        if (!decoded?.mfaPending || !decoded?.sub) {
            throw new common_1.UnauthorizedException('Invalid MFA token.');
        }
        const codeHash = this.hashOtp(code);
        if (decoded.accountType === 'client') {
            const client = await this.clientModel.findById(decoded.sub).exec();
            if (!client || !client.mfaOtpHash || !client.mfaOtpExpiresAt) {
                throw new common_1.UnauthorizedException('No active MFA challenge found.');
            }
            if (client.mfaOtpExpiresAt.getTime() < Date.now()) {
                throw new common_1.UnauthorizedException('MFA code has expired. Please sign in again.');
            }
            if (client.mfaOtpHash !== codeHash) {
                throw new common_1.UnauthorizedException('Invalid verification code.');
            }
            client.mfaOtpHash = undefined;
            client.mfaOtpExpiresAt = undefined;
            client.lastLoginAt = new Date();
            await client.save();
            const access_token = await this.issueClientToken(client);
            const obj = client.toObject();
            delete obj.passwordHash;
            delete obj.resetPasswordTokenHash;
            delete obj.resetPasswordExpiresAt;
            delete obj.mfaOtpHash;
            return { ...obj, hasPassword: Boolean(client.passwordHash), access_token };
        }
        const user = await this.userModel.findById(decoded.sub).exec();
        if (!user || !user.mfaOtpHash || !user.mfaOtpExpiresAt) {
            throw new common_1.UnauthorizedException('No active MFA challenge found.');
        }
        if (user.mfaOtpExpiresAt.getTime() < Date.now()) {
            throw new common_1.UnauthorizedException('MFA code has expired. Please sign in again.');
        }
        if (user.mfaOtpHash !== codeHash) {
            throw new common_1.UnauthorizedException('Invalid verification code.');
        }
        user.mfaOtpHash = undefined;
        user.mfaOtpExpiresAt = undefined;
        user.lastLoginAt = new Date();
        await user.save();
        return this.buildUserSessionResponse(user);
    }
    async toggleMfa(authUser, enabled) {
        if (authUser.accountType === 'client') {
            const updated = await this.clientModel
                .findByIdAndUpdate(authUser.userId, { twoFactorEnabled: Boolean(enabled), mfaMethod: enabled ? 'email_otp' : 'none' }, { new: true })
                .exec();
            return { twoFactorEnabled: Boolean(updated?.twoFactorEnabled), mfaMethod: updated?.mfaMethod || 'none' };
        }
        const updated = await this.userModel
            .findByIdAndUpdate(authUser.userId, { twoFactorEnabled: Boolean(enabled), mfaMethod: enabled ? 'email_otp' : 'none' }, { new: true })
            .exec();
        return { twoFactorEnabled: Boolean(updated?.twoFactorEnabled), mfaMethod: updated?.mfaMethod || 'none' };
    }
    async getProfile(authUser) {
        if (authUser.accountType === 'client') {
            const client = await this.clientModel.findById(authUser.userId).select('-passwordHash -resetPasswordTokenHash -mfaOtpHash').exec();
            return { accountType: 'client', profile: client, authUser };
        }
        const user = await this.userModel.findById(authUser.userId).select('-passwordHash -mfaOtpHash -totpSecret').exec();
        return { accountType: authUser.accountType, profile: user, authUser };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = AuthService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(3, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(4, (0, mongoose_1.InjectModel)(client_schema_1.Client.name)),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService,
        email_service_1.EmailService,
        mongoose_2.Model,
        mongoose_2.Model])
], AuthService);
//# sourceMappingURL=auth.service.js.map