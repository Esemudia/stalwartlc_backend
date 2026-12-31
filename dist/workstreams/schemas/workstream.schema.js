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
exports.WorkstreamSchema = exports.Workstream = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let Workstream = class Workstream extends mongoose_2.Document {
    engagementId;
    organisationId;
    title;
    jurisdiction;
    phase;
    accountablePartner;
    scope;
    dependencies;
    acceptanceCriteria;
    qualitativeReview;
    milestones;
    feeModel;
    budgetAmount;
    currency;
    retainerAmount;
    disbursements;
    accruedAmount;
    amountBilled;
    paidAmount;
    timesheetHours;
    feeApprovalStatus;
    variations;
    coordinationMeetings;
    publicationState;
    offboardedAt;
};
exports.Workstream = Workstream;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Matter', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Workstream.prototype, "engagementId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'ExternalOrganisation' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Workstream.prototype, "organisationId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Workstream.prototype, "title", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Workstream.prototype, "jurisdiction", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'execution' }),
    __metadata("design:type", String)
], Workstream.prototype, "phase", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Workstream.prototype, "accountablePartner", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Workstream.prototype, "scope", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], Workstream.prototype, "dependencies", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Workstream.prototype, "acceptanceCriteria", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Workstream.prototype, "qualitativeReview", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [
            {
                title: String,
                dueDate: Date,
                internalDueDate: Date,
                status: { type: String, default: 'pending' },
                deliverableSummary: String,
                acceptanceMet: { type: Boolean, default: false },
            },
        ],
        default: [],
    }),
    __metadata("design:type", Array)
], Workstream.prototype, "milestones", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'fixed', enum: ['fixed', 'capped', 'hourly', 'milestone'] }),
    __metadata("design:type", String)
], Workstream.prototype, "feeModel", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Workstream.prototype, "budgetAmount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'NGN' }),
    __metadata("design:type", String)
], Workstream.prototype, "currency", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Workstream.prototype, "retainerAmount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Workstream.prototype, "disbursements", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Workstream.prototype, "accruedAmount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Workstream.prototype, "amountBilled", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Workstream.prototype, "paidAmount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], Workstream.prototype, "timesheetHours", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'pending', enum: ['pending', 'approved', 'rejected'] }),
    __metadata("design:type", String)
], Workstream.prototype, "feeApprovalStatus", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [{ description: String, amount: Number, approvedBy: String, approvedAt: Date }],
        default: [],
    }),
    __metadata("design:type", Array)
], Workstream.prototype, "variations", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [
            {
                title: String,
                scheduledAt: Date,
                timezone: String,
                participants: [String],
                agenda: String,
                decisions: String,
                actionItems: [{ title: String, assignedTo: String, generatedTaskId: String }],
            },
        ],
        default: [],
    }),
    __metadata("design:type", Array)
], Workstream.prototype, "coordinationMeetings", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'internal_stalwart',
        enum: ['internal_stalwart', 'joint_legal_team', 'client_published'],
    }),
    __metadata("design:type", String)
], Workstream.prototype, "publicationState", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Workstream.prototype, "offboardedAt", void 0);
exports.Workstream = Workstream = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'workstreams' })
], Workstream);
exports.WorkstreamSchema = mongoose_1.SchemaFactory.createForClass(Workstream);
//# sourceMappingURL=workstream.schema.js.map