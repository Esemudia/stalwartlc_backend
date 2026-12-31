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
exports.RiskItemSchema = exports.RiskItem = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let RiskItem = class RiskItem extends mongoose_2.Document {
    entityId;
    clientId;
    engagementId;
    sourceType;
    sourceId;
    title;
    likelihood;
    impact;
    rating;
    mitigation;
    residualRisk;
    dataConfidence;
    status;
    reviewedBy;
};
exports.RiskItem = RiskItem;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Entity', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], RiskItem.prototype, "entityId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Client' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], RiskItem.prototype, "clientId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Matter' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], RiskItem.prototype, "engagementId", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'obligation',
        enum: ['obligation', 'licence', 'contract', 'litigation', 'governance', 'other'],
    }),
    __metadata("design:type", String)
], RiskItem.prototype, "sourceType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], RiskItem.prototype, "sourceId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], RiskItem.prototype, "title", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 3, min: 1, max: 5 }),
    __metadata("design:type", Number)
], RiskItem.prototype, "likelihood", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 3, min: 1, max: 5 }),
    __metadata("design:type", Number)
], RiskItem.prototype, "impact", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'medium', enum: ['low', 'medium', 'high', 'critical'] }),
    __metadata("design:type", String)
], RiskItem.prototype, "rating", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], RiskItem.prototype, "mitigation", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], RiskItem.prototype, "residualRisk", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'verified', enum: ['verified', 'client_supplied'] }),
    __metadata("design:type", String)
], RiskItem.prototype, "dataConfidence", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'open', enum: ['open', 'mitigated', 'accepted', 'closed'] }),
    __metadata("design:type", String)
], RiskItem.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], RiskItem.prototype, "reviewedBy", void 0);
exports.RiskItem = RiskItem = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'risk_register' })
], RiskItem);
exports.RiskItemSchema = mongoose_1.SchemaFactory.createForClass(RiskItem);
//# sourceMappingURL=risk-item.schema.js.map