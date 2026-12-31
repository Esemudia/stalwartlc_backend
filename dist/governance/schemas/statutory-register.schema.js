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
exports.StatutoryRegisterSchema = exports.StatutoryRegister = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let StatutoryRegister = class StatutoryRegister extends mongoose_2.Document {
    entityId;
    clientId;
    registerType;
    entries;
    amendmentHistory;
};
exports.StatutoryRegister = StatutoryRegister;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Entity', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], StatutoryRegister.prototype, "entityId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Client' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], StatutoryRegister.prototype, "clientId", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        enum: [
            'directors',
            'shareholders',
            'beneficial_owners',
            'secretaries',
            'allotments',
            'share_transfers',
            'charges',
            'directors_interests',
            'committee_membership',
            'powers_of_attorney',
            'authorised_signatories',
        ],
    }),
    __metadata("design:type", String)
], StatutoryRegister.prototype, "registerType", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [
            {
                name: String,
                roleOrCapacity: String,
                holdingOrShare: String,
                effectiveDate: Date,
                endDate: Date,
                status: { type: String, default: 'active' },
                supportingDocIds: [String],
                notes: String,
            },
        ],
        default: [],
    }),
    __metadata("design:type", Array)
], StatutoryRegister.prototype, "entries", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [
            {
                amendedAt: Date,
                amendedBy: String,
                summary: String,
            },
        ],
        default: [],
    }),
    __metadata("design:type", Array)
], StatutoryRegister.prototype, "amendmentHistory", void 0);
exports.StatutoryRegister = StatutoryRegister = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'statutory_registers' })
], StatutoryRegister);
exports.StatutoryRegisterSchema = mongoose_1.SchemaFactory.createForClass(StatutoryRegister);
//# sourceMappingURL=statutory-register.schema.js.map