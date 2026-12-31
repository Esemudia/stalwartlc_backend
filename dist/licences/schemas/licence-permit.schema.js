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
exports.LicencePermitSchema = exports.LicencePermit = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let LicencePermit = class LicencePermit extends mongoose_2.Document {
    entityId;
    clientId;
    instrumentType;
    title;
    referenceNumber;
    issuingAuthority;
    participatingInterests;
    grantDate;
    expiryDate;
    renewalApplicationDeadline;
    internalPrepDate;
    fees;
    status;
};
exports.LicencePermit = LicencePermit;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Entity', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], LicencePermit.prototype, "entityId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Client' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], LicencePermit.prototype, "clientId", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'permit',
        enum: ['OPL', 'OML', 'lease', 'permit', 'approval', 'other'],
    }),
    __metadata("design:type", String)
], LicencePermit.prototype, "instrumentType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], LicencePermit.prototype, "title", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], LicencePermit.prototype, "referenceNumber", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], LicencePermit.prototype, "issuingAuthority", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ party: String, percentage: Number }], default: [] }),
    __metadata("design:type", Array)
], LicencePermit.prototype, "participatingInterests", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], LicencePermit.prototype, "grantDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Date)
], LicencePermit.prototype, "expiryDate", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], LicencePermit.prototype, "renewalApplicationDeadline", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], LicencePermit.prototype, "internalPrepDate", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], LicencePermit.prototype, "fees", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'active',
        enum: ['active', 'renewal_in_progress', 'expired', 'relinquished'],
    }),
    __metadata("design:type", String)
], LicencePermit.prototype, "status", void 0);
exports.LicencePermit = LicencePermit = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'licences_permits' })
], LicencePermit);
exports.LicencePermitSchema = mongoose_1.SchemaFactory.createForClass(LicencePermit);
//# sourceMappingURL=licence-permit.schema.js.map