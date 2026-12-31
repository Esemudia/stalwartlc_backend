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
exports.ObligationSchema = exports.Obligation = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let Obligation = class Obligation extends mongoose_2.Document {
    entityId;
    clientId;
    engagementId;
    sourceType;
    sourceId;
    regulatorId;
    ruleId;
    title;
    description;
    legalDeadline;
    internalDeadline;
    originalDeadline;
    extensionHistory;
    ownerId;
    supervisorId;
    status;
    evidenceDocIds;
    closureNotes;
    completedAt;
    lastReminderDays;
    dataConfidence;
};
exports.Obligation = Obligation;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Entity', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Obligation.prototype, "entityId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Client' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Obligation.prototype, "clientId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Matter' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Obligation.prototype, "engagementId", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'statute',
        enum: ['statute', 'licence', 'contract', 'board_resolution', 'regulatory_notice'],
    }),
    __metadata("design:type", String)
], Obligation.prototype, "sourceType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Obligation.prototype, "sourceId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Regulator' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Obligation.prototype, "regulatorId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'ObligationRule' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Obligation.prototype, "ruleId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Obligation.prototype, "title", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Obligation.prototype, "description", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Date)
], Obligation.prototype, "legalDeadline", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Obligation.prototype, "internalDeadline", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Obligation.prototype, "originalDeadline", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [
            {
                previousDeadline: Date,
                newDeadline: Date,
                reason: String,
                approvedBy: String,
                extendedAt: Date,
            },
        ],
        default: [],
    }),
    __metadata("design:type", Array)
], Obligation.prototype, "extensionHistory", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Obligation.prototype, "ownerId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Obligation.prototype, "supervisorId", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'upcoming',
        enum: ['upcoming', 'due_soon', 'overdue', 'completed', 'extended'],
    }),
    __metadata("design:type", String)
], Obligation.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], Obligation.prototype, "evidenceDocIds", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Obligation.prototype, "closureNotes", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Obligation.prototype, "completedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Number)
], Obligation.prototype, "lastReminderDays", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'verified', enum: ['verified', 'client_supplied'] }),
    __metadata("design:type", String)
], Obligation.prototype, "dataConfidence", void 0);
exports.Obligation = Obligation = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'obligations' })
], Obligation);
exports.ObligationSchema = mongoose_1.SchemaFactory.createForClass(Obligation);
//# sourceMappingURL=obligation.schema.js.map