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
exports.RegulatoryUpdateSchema = exports.RegulatoryUpdate = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let RegulatoryUpdate = class RegulatoryUpdate extends mongoose_2.Document {
    title;
    jurisdiction;
    authority;
    effectiveDate;
    summary;
    impactedEntityIds;
    verificationStatus;
    verifiedBy;
    verifiedAt;
    activatedRuleId;
};
exports.RegulatoryUpdate = RegulatoryUpdate;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], RegulatoryUpdate.prototype, "title", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'Nigeria' }),
    __metadata("design:type", String)
], RegulatoryUpdate.prototype, "jurisdiction", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], RegulatoryUpdate.prototype, "authority", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], RegulatoryUpdate.prototype, "effectiveDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], RegulatoryUpdate.prototype, "summary", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [mongoose_2.Types.ObjectId], ref: 'Entity', default: [] }),
    __metadata("design:type", Array)
], RegulatoryUpdate.prototype, "impactedEntityIds", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'pending_review',
        enum: ['pending_review', 'verified', 'rule_activated', 'dismissed'],
    }),
    __metadata("design:type", String)
], RegulatoryUpdate.prototype, "verificationStatus", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], RegulatoryUpdate.prototype, "verifiedBy", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], RegulatoryUpdate.prototype, "verifiedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'ObligationRule' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], RegulatoryUpdate.prototype, "activatedRuleId", void 0);
exports.RegulatoryUpdate = RegulatoryUpdate = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'regulatory_updates' })
], RegulatoryUpdate);
exports.RegulatoryUpdateSchema = mongoose_1.SchemaFactory.createForClass(RegulatoryUpdate);
//# sourceMappingURL=regulatory-update.schema.js.map