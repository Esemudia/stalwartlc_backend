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
var ExternalOrganisationsController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExternalOrganisationsController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const external_organisation_schema_1 = require("./schemas/external-organisation.schema");
const external_invitation_schema_1 = require("./schemas/external-invitation.schema");
const user_schema_1 = require("../users/schemas/user.schema");
const matter_schema_1 = require("../matters/schemas/matter.schema");
const auditlog_schema_1 = require("../audit/schemas/auditlog.schema");
const email_service_1 = require("../communications/email.service");
const auth_service_1 = require("../auth/auth.service");
const public_decorator_1 = require("../auth/public.decorator");
const request_context_1 = require("../auth/request-context");
let ExternalOrganisationsController = ExternalOrganisationsController_1 = class ExternalOrganisationsController {
    orgModel;
    inviteModel;
    userModel;
    matterModel;
    auditLogModel;
    emailService;
    authService;
    logger = new common_1.Logger(ExternalOrganisationsController_1.name);
    constructor(orgModel, inviteModel, userModel, matterModel, auditLogModel, emailService, authService) {
        this.orgModel = orgModel;
        this.inviteModel = inviteModel;
        this.userModel = userModel;
        this.matterModel = matterModel;
        this.auditLogModel = auditLogModel;
        this.emailService = emailService;
        this.authService = authService;
    }
    hashToken(token) {
        return crypto.createHash('sha256').update(token.trim()).digest('hex');
    }
    async findAll(req) {
        if (!(0, request_context_1.isAdminRole)(req?.user?.role) && req?.user?.role !== 'lawyer') {
            throw new common_1.ForbiddenException('Access restricted to firm staff and administrators.');
        }
        return this.orgModel.find().sort({ createdAt: -1 }).exec();
    }
    async create(dto, req) {
        if (!(0, request_context_1.isAdminRole)(req?.user?.role)) {
            throw new common_1.ForbiddenException('Only administrators can register external organisations.');
        }
        const jurisdiction = (dto.jurisdiction || 'Nigeria').trim();
        const isCrossBorder = dto.isCrossBorder !== undefined
            ? Boolean(dto.isCrossBorder)
            : jurisdiction.toLowerCase() !== 'nigeria';
        const created = await this.orgModel.create({
            ...dto,
            jurisdiction,
            isCrossBorder,
            createdBy: mongoose_2.Types.ObjectId.isValid(req?.user?.userId)
                ? new mongoose_2.Types.ObjectId(req.user.userId)
                : undefined,
        });
        if (mongoose_2.Types.ObjectId.isValid(req?.user?.userId)) {
            await this.auditLogModel.create({
                userId: new mongoose_2.Types.ObjectId(req.user.userId),
                action: 'external_organisation_created',
                entityType: 'ExternalOrganisation',
                entityId: created._id,
                metadata: {
                    name: created.name,
                    jurisdiction,
                    isCrossBorder,
                    ndpa2023Logged: isCrossBorder,
                },
            });
        }
        return created;
    }
    async listInvitations(req) {
        if (!(0, request_context_1.isAdminRole)(req?.user?.role)) {
            throw new common_1.ForbiddenException('Only administrators can view external invitations.');
        }
        return this.inviteModel
            .find()
            .populate('organisationId', 'name jurisdiction isCrossBorder status')
            .sort({ createdAt: -1 })
            .exec();
    }
    async createInvitation(orgId, dto, req) {
        if (!(0, request_context_1.isAdminRole)(req?.user?.role)) {
            throw new common_1.ForbiddenException('Only administrators can send external invitations.');
        }
        const org = await this.orgModel.findById(orgId).exec();
        if (!org || org.status !== 'active') {
            throw new common_1.NotFoundException('Active external organisation not found.');
        }
        const email = (dto?.email || '').trim().toLowerCase();
        if (!email) {
            throw new common_1.BadRequestException('Invitee email address is required.');
        }
        const rawToken = crypto.randomBytes(24).toString('hex');
        const tokenHash = this.hashToken(rawToken);
        const hours = Math.max(1, Math.min(720, Number(dto.inviteExpiryHours) || 72));
        const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);
        const accessExpiresAt = dto.accessExpiresAt ? new Date(dto.accessExpiresAt) : undefined;
        const assignedMatterIds = (dto.assignedMatterIds || [])
            .filter((id) => mongoose_2.Types.ObjectId.isValid(id))
            .map((id) => new mongoose_2.Types.ObjectId(id));
        if (assignedMatterIds.length > 0) {
            await this.matterModel.updateMany({ _id: { $in: assignedMatterIds } }, { $addToSet: { externalOrganisationIds: org._id } });
        }
        const invitation = await this.inviteModel.create({
            organisationId: org._id,
            email,
            firstName: dto.firstName?.trim(),
            lastName: dto.lastName?.trim(),
            role: dto.role || 'external_partner',
            assignedMatterIds,
            tokenHash,
            expiresAt,
            accessExpiresAt,
            invitedBy: mongoose_2.Types.ObjectId.isValid(req?.user?.userId)
                ? new mongoose_2.Types.ObjectId(req.user.userId)
                : undefined,
        });
        const portalOrigin = process.env.ADMIN_PORTAL_URL || req?.headers?.origin || 'https://portal.stalwartlc.com';
        const inviteUrl = `${String(portalOrigin).replace(/\/+$/, '')}/invite/external/${rawToken}`;
        const emailRes = await this.emailService.sendEmail({
            to: email,
            subject: `Stalwart Law Consult — External Collaboration Invitation (${org.name})`,
            clientName: [dto.firstName, dto.lastName].filter(Boolean).join(' ') || email,
            senderName: 'Stalwart Law Consult',
            senderRole: 'admin',
            body: `You have been invited to collaborate on Stalwart Law Consult Legal Portfolio as ${org.name}.\n\nAccept your invitation using this link (valid for ${hours} hours):\n${inviteUrl}\n\nYour access is scoped strictly to assigned engagements.`,
        });
        if (emailRes.status === 'not_configured') {
            this.logger.warn(`SMTP not configured — External invite URL for ${email}: ${inviteUrl}`);
        }
        if (mongoose_2.Types.ObjectId.isValid(req?.user?.userId)) {
            await this.auditLogModel.create({
                userId: new mongoose_2.Types.ObjectId(req.user.userId),
                action: 'external_invitation_sent',
                entityType: 'ExternalInvitation',
                entityId: invitation._id,
                metadata: {
                    email,
                    organisationId: String(org._id),
                    organisationName: org.name,
                    isCrossBorder: Boolean(org.isCrossBorder),
                    jurisdiction: org.jurisdiction,
                    assignedMatterCount: assignedMatterIds.length,
                },
            });
        }
        return {
            invitation,
            inviteToken: rawToken,
            inviteUrl,
            emailStatus: emailRes.status,
        };
    }
    async acceptInvitation(body) {
        const token = (body?.token || '').trim();
        const password = (body?.password || '').toString();
        if (!token || password.length < 8) {
            throw new common_1.BadRequestException('Valid invitation token and a password of at least 8 characters are required.');
        }
        const tokenHash = this.hashToken(token);
        const invitation = await this.inviteModel.findOne({ tokenHash }).exec();
        if (!invitation) {
            throw new common_1.BadRequestException('Invalid invitation token.');
        }
        if (invitation.revokedAt) {
            throw new common_1.ForbiddenException('This invitation has been revoked.');
        }
        if (invitation.acceptedAt) {
            throw new common_1.BadRequestException('This invitation has already been accepted.');
        }
        if (new Date(invitation.expiresAt).getTime() < Date.now()) {
            throw new common_1.BadRequestException('This invitation has expired.');
        }
        const org = await this.orgModel.findById(invitation.organisationId).exec();
        if (!org || org.status !== 'active') {
            throw new common_1.ForbiddenException('The external organisation is no longer active.');
        }
        const passwordHash = await bcrypt.hash(password, 10);
        let user = await this.userModel.findOne({ email: invitation.email.toLowerCase() }).exec();
        if (user) {
            user.passwordHash = passwordHash;
            user.role = invitation.role;
            user.organisationId = org._id;
            user.assignedMatterIds = invitation.assignedMatterIds;
            user.accessExpiresAt = invitation.accessExpiresAt;
            user.offboardedAt = undefined;
            user.status = 'active';
            user.tokenVersion = (user.tokenVersion ?? 1) + 1;
            await user.save();
        }
        else {
            user = await this.userModel.create({
                email: invitation.email.toLowerCase(),
                firstName: body.firstName?.trim() || invitation.firstName || org.name,
                lastName: body.lastName?.trim() || invitation.lastName || 'Partner',
                passwordHash,
                role: invitation.role,
                organisationId: org._id,
                assignedMatterIds: invitation.assignedMatterIds,
                accessExpiresAt: invitation.accessExpiresAt,
                status: 'active',
                title: `${org.name} (${invitation.role.replace('_', ' ')})`,
            });
        }
        invitation.acceptedAt = new Date();
        await invitation.save();
        await this.auditLogModel.create({
            userId: user._id,
            action: 'external_invitation_accepted',
            entityType: 'ExternalOrganisation',
            entityId: org._id,
            metadata: {
                email: user.email,
                role: user.role,
                isCrossBorder: Boolean(org.isCrossBorder),
                jurisdiction: org.jurisdiction,
            },
        });
        const plainUser = user.toObject();
        delete plainUser.passwordHash;
        return this.authService.login(plainUser);
    }
    async revokeInvitation(id, req) {
        if (!(0, request_context_1.isAdminRole)(req?.user?.role)) {
            throw new common_1.ForbiddenException('Only administrators can revoke invitations.');
        }
        const updated = await this.inviteModel
            .findByIdAndUpdate(id, { revokedAt: new Date() }, { new: true })
            .exec();
        if (!updated)
            throw new common_1.NotFoundException('Invitation not found.');
        return updated;
    }
    async nominateTeamMember(dto, req) {
        const orgId = req?.user?.organisationId;
        if (!orgId || !mongoose_2.Types.ObjectId.isValid(orgId)) {
            throw new common_1.ForbiddenException('Only designated external partners can nominate team members.');
        }
        const email = (dto?.email || '').trim().toLowerCase();
        if (!email)
            throw new common_1.BadRequestException('Nominee email is required.');
        const rawToken = crypto.randomBytes(24).toString('hex');
        return this.inviteModel.create({
            organisationId: new mongoose_2.Types.ObjectId(orgId),
            email,
            firstName: dto.firstName?.trim(),
            lastName: dto.lastName?.trim(),
            role: dto.role || 'external_adviser',
            assignedMatterIds: (dto.assignedMatterIds || [])
                .filter((id) => mongoose_2.Types.ObjectId.isValid(id))
                .map((id) => new mongoose_2.Types.ObjectId(id)),
            assignedWorkstreamIds: (dto.assignedWorkstreamIds || [])
                .filter((id) => mongoose_2.Types.ObjectId.isValid(id))
                .map((id) => new mongoose_2.Types.ObjectId(id)),
            approvalStatus: 'pending_approval',
            nominatedBy: mongoose_2.Types.ObjectId.isValid(req?.user?.userId)
                ? new mongoose_2.Types.ObjectId(req.user.userId)
                : undefined,
            tokenHash: this.hashToken(rawToken),
            expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
        });
    }
    async approveNomination(id, req) {
        if (!(0, request_context_1.isAdminRole)(req?.user?.role) && req?.user?.role !== 'lawyer') {
            throw new common_1.ForbiddenException('Only Lead Counsel or Administrators can approve nominations.');
        }
        const inv = await this.inviteModel.findById(id).exec();
        if (!inv)
            throw new common_1.NotFoundException('Invitation not found.');
        const rawToken = crypto.randomBytes(24).toString('hex');
        inv.tokenHash = this.hashToken(rawToken);
        inv.approvalStatus = 'approved';
        inv.expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000);
        await inv.save();
        const portalOrigin = process.env.ADMIN_PORTAL_URL || req?.headers?.origin || 'https://admin.stalwartlc.com';
        const inviteUrl = `${String(portalOrigin).replace(/\/+$/, '')}/invite/external/${rawToken}`;
        await this.emailService.sendEmail({
            to: inv.email,
            subject: 'Stalwart Law Consult — External Collaboration Invitation Approved',
            clientName: [inv.firstName, inv.lastName].filter(Boolean).join(' ') || inv.email,
            senderName: 'Stalwart Law Consult',
            senderRole: 'admin',
            body: `Your nomination to collaborate on Stalwart Law Consult has been approved.\n\nAccept your invitation:\n${inviteUrl}`,
        });
        return { invitation: inv, inviteUrl };
    }
    async offboardOrganisation(id, req) {
        if (!(0, request_context_1.isAdminRole)(req?.user?.role)) {
            throw new common_1.ForbiddenException('Only administrators can offboard external organisations.');
        }
        const now = new Date();
        const org = await this.orgModel
            .findByIdAndUpdate(id, { status: 'offboarded', offboardedAt: now }, { new: true })
            .exec();
        if (!org)
            throw new common_1.NotFoundException('External organisation not found.');
        const usersResult = await this.userModel
            .updateMany({ organisationId: org._id }, {
            $set: { status: 'suspended', offboardedAt: now },
            $inc: { tokenVersion: 1 },
        })
            .exec();
        await this.inviteModel
            .updateMany({ organisationId: org._id, acceptedAt: null, revokedAt: null }, { $set: { revokedAt: now } })
            .exec();
        if (mongoose_2.Types.ObjectId.isValid(req?.user?.userId)) {
            await this.auditLogModel.create({
                userId: new mongoose_2.Types.ObjectId(req.user.userId),
                action: 'external_organisation_offboarded',
                entityType: 'ExternalOrganisation',
                entityId: org._id,
                metadata: {
                    name: org.name,
                    revokedUsers: usersResult.modifiedCount || 0,
                },
            });
        }
        return {
            organisation: org,
            revokedUsers: usersResult.modifiedCount || 0,
        };
    }
};
exports.ExternalOrganisationsController = ExternalOrganisationsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ExternalOrganisationsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ExternalOrganisationsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)('invitations'),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ExternalOrganisationsController.prototype, "listInvitations", null);
__decorate([
    (0, common_1.Post)(':id/invite'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ExternalOrganisationsController.prototype, "createInvitation", null);
__decorate([
    (0, public_decorator_1.Public)(),
    (0, common_1.Post)('invitations/accept'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ExternalOrganisationsController.prototype, "acceptInvitation", null);
__decorate([
    (0, common_1.Post)('invitations/:id/revoke'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ExternalOrganisationsController.prototype, "revokeInvitation", null);
__decorate([
    (0, common_1.Post)('nominate'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ExternalOrganisationsController.prototype, "nominateTeamMember", null);
__decorate([
    (0, common_1.Post)('invitations/:id/approve'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ExternalOrganisationsController.prototype, "approveNomination", null);
__decorate([
    (0, common_1.Post)(':id/offboard'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ExternalOrganisationsController.prototype, "offboardOrganisation", null);
exports.ExternalOrganisationsController = ExternalOrganisationsController = ExternalOrganisationsController_1 = __decorate([
    (0, common_1.Controller)('api/v1/external-organisations'),
    __param(0, (0, mongoose_1.InjectModel)(external_organisation_schema_1.ExternalOrganisation.name)),
    __param(1, (0, mongoose_1.InjectModel)(external_invitation_schema_1.ExternalInvitation.name)),
    __param(2, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(3, (0, mongoose_1.InjectModel)(matter_schema_1.Matter.name)),
    __param(4, (0, mongoose_1.InjectModel)(auditlog_schema_1.AuditLog.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        email_service_1.EmailService,
        auth_service_1.AuthService])
], ExternalOrganisationsController);
//# sourceMappingURL=external-organisations.controller.js.map