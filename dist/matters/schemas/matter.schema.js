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
exports.MatterSchema = exports.Matter = exports.NIGERIAN_STATES = exports.COURTS = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
exports.COURTS = [
    'State High Court',
    'Federal High Court',
    'Court of Appeal',
    'Supreme Court',
];
exports.NIGERIAN_STATES = [
    'Abia',
    'Adamawa',
    'Akwa Ibom',
    'Anambra',
    'Bauchi',
    'Bayelsa',
    'Benue',
    'Borno',
    'Cross River',
    'Delta',
    'Ebonyi',
    'Edo',
    'Ekiti',
    'Enugu',
    'FCT - Abuja',
    'Gombe',
    'Imo',
    'Jigawa',
    'Kaduna',
    'Kano',
    'Katsina',
    'Kebbi',
    'Kogi',
    'Kwara',
    'Lagos',
    'Nasarawa',
    'Niger',
    'Ogun',
    'Ondo',
    'Osun',
    'Oyo',
    'Plateau',
    'Rivers',
    'Sokoto',
    'Taraba',
    'Yobe',
    'Zamfara',
];
let Matter = class Matter extends mongoose_2.Document {
    matterNumber;
    title;
    clientId;
    entityId;
    engagementType;
    engagementMode;
    leadOrganisationId;
    publicationState;
    externalOrganisationIds;
    description;
    matterType;
    suitNumber;
    courtName;
    state;
    status;
    priority;
    assignedPartnerId;
    assignedLawyerIds;
    paralegalIds;
    court;
    opposingParty;
    opposingCounsel;
    opposingCounselDetails;
    policeStation;
    investigatingOfficer;
    investigationRef;
    transactionRef;
    transactionValue;
    counterparty;
    importantDates;
    openedAt;
    closedAt;
    createdBy;
};
exports.Matter = Matter;
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true }),
    __metadata("design:type", String)
], Matter.prototype, "matterNumber", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Matter.prototype, "title", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Client', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Matter.prototype, "clientId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Entity' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Matter.prototype, "entityId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'Legal Matter' }),
    __metadata("design:type", String)
], Matter.prototype, "engagementType", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'internal',
        enum: ['internal', 'stalwart_led_collaborative', 'external_led_collaborative'],
    }),
    __metadata("design:type", String)
], Matter.prototype, "engagementMode", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'ExternalOrganisation' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Matter.prototype, "leadOrganisationId", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'client_published',
        enum: ['internal_stalwart', 'joint_legal_team', 'client_published'],
    }),
    __metadata("design:type", String)
], Matter.prototype, "publicationState", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ type: mongoose_2.Types.ObjectId, ref: 'ExternalOrganisation' }], default: [] }),
    __metadata("design:type", Array)
], Matter.prototype, "externalOrganisationIds", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Matter.prototype, "description", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'Litigation' }),
    __metadata("design:type", String)
], Matter.prototype, "matterType", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Matter.prototype, "suitNumber", void 0);
__decorate([
    (0, mongoose_1.Prop)({ enum: [...exports.COURTS, ''] }),
    __metadata("design:type", String)
], Matter.prototype, "courtName", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Matter.prototype, "state", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'active' }),
    __metadata("design:type", String)
], Matter.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'normal' }),
    __metadata("design:type", String)
], Matter.prototype, "priority", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Matter.prototype, "assignedPartnerId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ type: mongoose_2.Types.ObjectId, ref: 'User' }] }),
    __metadata("design:type", Array)
], Matter.prototype, "assignedLawyerIds", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ type: mongoose_2.Types.ObjectId, ref: 'User' }] }),
    __metadata("design:type", Array)
], Matter.prototype, "paralegalIds", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object }),
    __metadata("design:type", Object)
], Matter.prototype, "court", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Matter.prototype, "opposingParty", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Matter.prototype, "opposingCounsel", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object }),
    __metadata("design:type", Object)
], Matter.prototype, "opposingCounselDetails", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Matter.prototype, "policeStation", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Matter.prototype, "investigatingOfficer", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Matter.prototype, "investigationRef", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Matter.prototype, "transactionRef", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Matter.prototype, "transactionValue", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], Matter.prototype, "counterparty", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object }),
    __metadata("design:type", Object)
], Matter.prototype, "importantDates", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: Date.now }),
    __metadata("design:type", Date)
], Matter.prototype, "openedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], Matter.prototype, "closedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Matter.prototype, "createdBy", void 0);
exports.Matter = Matter = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Matter);
exports.MatterSchema = mongoose_1.SchemaFactory.createForClass(Matter);
//# sourceMappingURL=matter.schema.js.map