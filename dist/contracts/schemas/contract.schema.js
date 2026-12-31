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
exports.ContractSchema = exports.Contract = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let Contract = class Contract extends mongoose_2.Document {
    entityId;
    clientId;
    engagementId;
    title;
    counterparty;
    effectiveDate;
    expiryDate;
    renewalNoticeDate;
    governingLaw;
    contractValue;
    status;
    transactionPhase;
    clauses;
    defaults;
    issuesAndDecisions;
};
exports.Contract = Contract;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Entity', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Contract.prototype, "entityId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Client' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Contract.prototype, "clientId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Matter' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Contract.prototype, "engagementId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Contract.prototype, "title", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Contract.prototype, "counterparty", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Contract.prototype, "effectiveDate", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Contract.prototype, "expiryDate", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Contract.prototype, "renewalNoticeDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'Nigerian Law' }),
    __metadata("design:type", String)
], Contract.prototype, "governingLaw", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Contract.prototype, "contractValue", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'active',
        enum: ['active', 'in_negotiation', 'default_notice', 'terminated', 'expired'],
    }),
    __metadata("design:type", String)
], Contract.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'post_closing',
        enum: ['due_diligence', 'drafting', 'signing', 'closing', 'post_closing'],
    }),
    __metadata("design:type", String)
], Contract.prototype, "transactionPhase", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [
            {
                clauseRef: String,
                obligationSummary: String,
                dueDate: Date,
                ownerId: String,
                status: { type: String, default: 'open' },
            },
        ],
        default: [],
    }),
    __metadata("design:type", Array)
], Contract.prototype, "clauses", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [
            {
                noticeDate: Date,
                curePeriodDays: Number,
                cureDeadline: Date,
                description: String,
                status: { type: String, default: 'open' },
            },
        ],
        default: [],
    }),
    __metadata("design:type", Array)
], Contract.prototype, "defaults", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [
            {
                title: String,
                issueType: String,
                decision: String,
                decidedBy: String,
                decidedAt: Date,
                status: { type: String, default: 'open' },
            },
        ],
        default: [],
    }),
    __metadata("design:type", Array)
], Contract.prototype, "issuesAndDecisions", void 0);
exports.Contract = Contract = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'contracts' })
], Contract);
exports.ContractSchema = mongoose_1.SchemaFactory.createForClass(Contract);
//# sourceMappingURL=contract.schema.js.map