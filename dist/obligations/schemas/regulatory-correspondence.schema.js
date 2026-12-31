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
exports.RegulatoryCorrespondenceSchema = exports.RegulatoryCorrespondence = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let RegulatoryCorrespondence = class RegulatoryCorrespondence extends mongoose_2.Document {
    entityId;
    clientId;
    regulatorId;
    correspondenceType;
    subject;
    referenceNumber;
    receivedDate;
    responseDeadline;
    remediationCommitment;
    responseSubmittedAt;
    status;
    generatedObligationId;
    generatedTaskId;
};
exports.RegulatoryCorrespondence = RegulatoryCorrespondence;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Entity', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], RegulatoryCorrespondence.prototype, "entityId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Client' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], RegulatoryCorrespondence.prototype, "clientId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Regulator' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], RegulatoryCorrespondence.prototype, "regulatorId", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'query',
        enum: [
            'query',
            'inspection',
            'audit',
            'information_request',
            'deficiency_notice',
            'enforcement_notice',
            'sanction',
            'general',
        ],
    }),
    __metadata("design:type", String)
], RegulatoryCorrespondence.prototype, "correspondenceType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], RegulatoryCorrespondence.prototype, "subject", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], RegulatoryCorrespondence.prototype, "referenceNumber", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: Date.now }),
    __metadata("design:type", Date)
], RegulatoryCorrespondence.prototype, "receivedDate", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], RegulatoryCorrespondence.prototype, "responseDeadline", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], RegulatoryCorrespondence.prototype, "remediationCommitment", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], RegulatoryCorrespondence.prototype, "responseSubmittedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'open', enum: ['open', 'responded', 'remediation_in_progress', 'closed'] }),
    __metadata("design:type", String)
], RegulatoryCorrespondence.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Obligation' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], RegulatoryCorrespondence.prototype, "generatedObligationId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Task' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], RegulatoryCorrespondence.prototype, "generatedTaskId", void 0);
exports.RegulatoryCorrespondence = RegulatoryCorrespondence = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'regulatory_correspondence' })
], RegulatoryCorrespondence);
exports.RegulatoryCorrespondenceSchema = mongoose_1.SchemaFactory.createForClass(RegulatoryCorrespondence);
//# sourceMappingURL=regulatory-correspondence.schema.js.map