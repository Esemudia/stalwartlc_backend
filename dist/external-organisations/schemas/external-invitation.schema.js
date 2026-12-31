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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExternalInvitationSchema = exports.ExternalInvitation = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let ExternalInvitation = class ExternalInvitation extends mongoose_2.Document {
    organisationId;
    email;
    firstName;
    lastName;
    role;
    assignedMatterIds;
    assignedWorkstreamIds;
    approvalStatus;
    nominatedBy;
    permissions;
    tokenHash;
    expiresAt;
    accessExpiresAt;
    acceptedAt;
    revokedAt;
    invitedBy;
};
exports.ExternalInvitation = ExternalInvitation;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'ExternalOrganisation', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], ExternalInvitation.prototype, "organisationId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], ExternalInvitation.prototype, "email", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], ExternalInvitation.prototype, "firstName", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], ExternalInvitation.prototype, "lastName", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'external_partner', enum: ['external_partner', 'external_adviser', 'auditor'] }),
    __metadata("design:type", String)
], ExternalInvitation.prototype, "role", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ type: mongoose_2.Types.ObjectId, ref: 'Matter' }], default: [] }),
    __metadata("design:type", Array)
], ExternalInvitation.prototype, "assignedMatterIds", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [mongoose_2.Types.ObjectId], default: [] }),
    __metadata("design:type", Array)
], ExternalInvitation.prototype, "assignedWorkstreamIds", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'approved', enum: ['approved', 'pending_approval', 'rejected'] }),
    __metadata("design:type", String)
], ExternalInvitation.prototype, "approvalStatus", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], ExternalInvitation.prototype, "nominatedBy", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: {
            canUpload: { type: Boolean, default: true },
            canDownload: { type: Boolean, default: true },
            canComment: { type: Boolean, default: true },
        },
        default: { canUpload: true, canDownload: true, canComment: true },
    }),
    __metadata("design:type", Object)
], ExternalInvitation.prototype, "permissions", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], ExternalInvitation.prototype, "tokenHash", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Date)
], ExternalInvitation.prototype, "expiresAt", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], ExternalInvitation.prototype, "accessExpiresAt", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], ExternalInvitation.prototype, "acceptedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], ExternalInvitation.prototype, "revokedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], ExternalInvitation.prototype, "invitedBy", void 0);
exports.ExternalInvitation = ExternalInvitation = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'external_invitations' })
], ExternalInvitation);
exports.ExternalInvitationSchema = mongoose_1.SchemaFactory.createForClass(ExternalInvitation);
//# sourceMappingURL=external-invitation.schema.js.map