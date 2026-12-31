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
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtStrategy = void 0;
const passport_jwt_1 = require("passport-jwt");
const passport_1 = require("@nestjs/passport");
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const user_schema_1 = require("../users/schemas/user.schema");
const client_schema_1 = require("../clients/schemas/client.schema");
const jwt_config_1 = require("./jwt.config");
const request_context_1 = require("./request-context");
function extractJwtFromHeaderOrQuery(req) {
    const fromHeader = passport_jwt_1.ExtractJwt.fromAuthHeaderAsBearerToken()(req);
    if (fromHeader)
        return fromHeader;
    const qToken = req?.query?.token;
    if (typeof qToken === 'string' && qToken.trim()) {
        return qToken.trim();
    }
    return null;
}
let JwtStrategy = class JwtStrategy extends (0, passport_1.PassportStrategy)(passport_jwt_1.Strategy) {
    userModel;
    clientModel;
    constructor(userModel, clientModel) {
        super({
            jwtFromRequest: extractJwtFromHeaderOrQuery,
            ignoreExpiration: false,
            secretOrKey: (0, jwt_config_1.getJwtSecret)(),
        });
        this.userModel = userModel;
        this.clientModel = clientModel;
    }
    async validate(payload) {
        if (!payload?.sub) {
            throw new common_1.UnauthorizedException('Invalid authentication token.');
        }
        if (payload.mfaPending) {
            throw new common_1.UnauthorizedException('MFA verification is required to complete sign-in.');
        }
        const accountType = payload.accountType || (payload.role === 'client' ? 'client' : 'user');
        if (accountType === 'client') {
            const client = await this.clientModel.findById(payload.sub).exec();
            if (!client) {
                throw new common_1.UnauthorizedException('Client account no longer exists.');
            }
            if ((client.status || 'active').toLowerCase() !== 'active') {
                throw new common_1.UnauthorizedException('Client account is not active.');
            }
            const currentVersion = client.tokenVersion ?? 1;
            if (payload.tokenVersion !== undefined && payload.tokenVersion !== currentVersion) {
                throw new common_1.UnauthorizedException('Session has been invalidated. Please sign in again.');
            }
            return {
                userId: String(client._id),
                clientId: String(client._id),
                email: client.email,
                role: (0, request_context_1.normalizeRole)(payload.role || 'client'),
                accountType: 'client',
                tokenVersion: currentVersion,
            };
        }
        const user = await this.userModel.findById(payload.sub).exec();
        if (!user) {
            throw new common_1.UnauthorizedException('User account no longer exists.');
        }
        if ((user.status || 'active').toLowerCase() !== 'active') {
            throw new common_1.UnauthorizedException('Account has been suspended or deactivated.');
        }
        if (user.offboardedAt && new Date(user.offboardedAt).getTime() <= Date.now()) {
            throw new common_1.UnauthorizedException('Your access has been offboarded and revoked.');
        }
        if (user.accessExpiresAt && new Date(user.accessExpiresAt).getTime() <= Date.now()) {
            throw new common_1.UnauthorizedException('Your temporary portal access has expired.');
        }
        const currentVersion = user.tokenVersion ?? 1;
        if (payload.tokenVersion !== undefined && payload.tokenVersion !== currentVersion) {
            throw new common_1.UnauthorizedException('Session has been invalidated. Please sign in again.');
        }
        return {
            userId: String(user._id),
            email: user.email,
            role: (0, request_context_1.normalizeRole)(user.role),
            accountType: user.organisationId ? 'external' : 'user',
            organisationId: user.organisationId ? String(user.organisationId) : undefined,
            assignedMatterIds: (user.assignedMatterIds || []).map((id) => String(id)),
            assignedEntityIds: (user.assignedEntityIds || []).map((id) => String(id)),
            tokenVersion: currentVersion,
        };
    }
};
exports.JwtStrategy = JwtStrategy;
exports.JwtStrategy = JwtStrategy = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(1, (0, mongoose_1.InjectModel)(client_schema_1.Client.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], JwtStrategy);
//# sourceMappingURL=jwt.strategy.js.map