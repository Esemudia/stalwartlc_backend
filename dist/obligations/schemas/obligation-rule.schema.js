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
exports.ObligationRuleSchema = exports.ObligationRule = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let ObligationRule = class ObligationRule extends mongoose_2.Document {
    title;
    regulatorId;
    jurisdiction;
    ruleType;
    frequencyMonths;
    leadDays;
    holidayRule;
    reminderSchedule;
    version;
    active;
    description;
};
exports.ObligationRule = ObligationRule;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], ObligationRule.prototype, "title", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Regulator' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], ObligationRule.prototype, "regulatorId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'Nigeria' }),
    __metadata("design:type", String)
], ObligationRule.prototype, "jurisdiction", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'recurring',
        enum: ['fixed', 'recurring', 'event_driven', 'fye_relative', 'notice_receipt'],
    }),
    __metadata("design:type", String)
], ObligationRule.prototype, "ruleType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 12 }),
    __metadata("design:type", Number)
], ObligationRule.prototype, "frequencyMonths", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 30 }),
    __metadata("design:type", Number)
], ObligationRule.prototype, "leadDays", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'next_business_day' }),
    __metadata("design:type", String)
], ObligationRule.prototype, "holidayRule", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [Number], default: [90, 60, 30, 14, 7, 1] }),
    __metadata("design:type", Array)
], ObligationRule.prototype, "reminderSchedule", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 1 }),
    __metadata("design:type", Number)
], ObligationRule.prototype, "version", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], ObligationRule.prototype, "active", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], ObligationRule.prototype, "description", void 0);
exports.ObligationRule = ObligationRule = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'obligation_rules' })
], ObligationRule);
exports.ObligationRuleSchema = mongoose_1.SchemaFactory.createForClass(ObligationRule);
//# sourceMappingURL=obligation-rule.schema.js.map