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
exports.ExternalOrganisationSchema = exports.ExternalOrganisation = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let ExternalOrganisation = class ExternalOrganisation extends mongoose_2.Document {
    name;
    organisationType;
    services;
    relationshipPartner;
    conflictCleared;
    conflictClearedAt;
    confidentialityTermsRef;
    disclosureAuthorityConfirmed;
    registrationNumber;
    jurisdiction;
    isCrossBorder;
    contactEmail;
    contactPhone;
    address;
    status;
    offboardedAt;
    createdBy;
};
exports.ExternalOrganisation = ExternalOrganisation;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], ExternalOrganisation.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'law_firm',
        enum: ['law_firm', 'individual_counsel', 'tax_financial_adviser', 'technical_consultant', 'investigator', 'other'],
    }),
    __metadata("design:type", String)
], ExternalOrganisation.prototype, "organisationType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], ExternalOrganisation.prototype, "services", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], ExternalOrganisation.prototype, "relationshipPartner", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: false }),
    __metadata("design:type", Boolean)
], ExternalOrganisation.prototype, "conflictCleared", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], ExternalOrganisation.prototype, "conflictClearedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], ExternalOrganisation.prototype, "confidentialityTermsRef", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: false }),
    __metadata("design:type", Boolean)
], ExternalOrganisation.prototype, "disclosureAuthorityConfirmed", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], ExternalOrganisation.prototype, "registrationNumber", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'Nigeria' }),
    __metadata("design:type", String)
], ExternalOrganisation.prototype, "jurisdiction", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: false }),
    __metadata("design:type", Boolean)
], ExternalOrganisation.prototype, "isCrossBorder", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], ExternalOrganisation.prototype, "contactEmail", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], ExternalOrganisation.prototype, "contactPhone", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], ExternalOrganisation.prototype, "address", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'active', enum: ['active', 'offboarded', 'suspended'] }),
    __metadata("design:type", String)
], ExternalOrganisation.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], ExternalOrganisation.prototype, "offboardedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], ExternalOrganisation.prototype, "createdBy", void 0);
exports.ExternalOrganisation = ExternalOrganisation = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'external_organisations' })
], ExternalOrganisation);
exports.ExternalOrganisationSchema = mongoose_1.SchemaFactory.createForClass(ExternalOrganisation);
//# sourceMappingURL=external-organisation.schema.js.map