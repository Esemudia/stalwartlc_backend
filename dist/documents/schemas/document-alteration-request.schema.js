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
exports.DocumentAlterationRequestSchema = exports.DocumentAlterationRequest = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let DocumentAlterationRequest = class DocumentAlterationRequest extends mongoose_2.Document {
    documentId;
    documentName;
    documentNumber;
    matterId;
    actionType;
    status;
    proposedChanges;
    previousValues;
    reason;
    requestedById;
    requestedByName;
    requestedByEmail;
    requestedByRole;
    reviewedById;
    reviewedByName;
    reviewedByRole;
    reviewedAt;
    reviewNote;
};
exports.DocumentAlterationRequest = DocumentAlterationRequest;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'AppDocument', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], DocumentAlterationRequest.prototype, "documentId", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], DocumentAlterationRequest.prototype, "documentName", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], DocumentAlterationRequest.prototype, "documentNumber", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Matter' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], DocumentAlterationRequest.prototype, "matterId", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        enum: ['edit', 'delete', 'replace_file', 'other'],
        default: 'edit',
    }),
    __metadata("design:type", String)
], DocumentAlterationRequest.prototype, "actionType", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        required: true,
        enum: ['pending', 'approved', 'rejected', 'cancelled'],
        default: 'pending',
    }),
    __metadata("design:type", String)
], DocumentAlterationRequest.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object, default: {} }),
    __metadata("design:type", Object)
], DocumentAlterationRequest.prototype, "proposedChanges", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Object, default: {} }),
    __metadata("design:type", Object)
], DocumentAlterationRequest.prototype, "previousValues", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], DocumentAlterationRequest.prototype, "reason", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], DocumentAlterationRequest.prototype, "requestedById", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], DocumentAlterationRequest.prototype, "requestedByName", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], DocumentAlterationRequest.prototype, "requestedByEmail", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], DocumentAlterationRequest.prototype, "requestedByRole", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], DocumentAlterationRequest.prototype, "reviewedById", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], DocumentAlterationRequest.prototype, "reviewedByName", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], DocumentAlterationRequest.prototype, "reviewedByRole", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], DocumentAlterationRequest.prototype, "reviewedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], DocumentAlterationRequest.prototype, "reviewNote", void 0);
exports.DocumentAlterationRequest = DocumentAlterationRequest = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'document_alteration_requests' })
], DocumentAlterationRequest);
exports.DocumentAlterationRequestSchema = mongoose_1.SchemaFactory.createForClass(DocumentAlterationRequest);
//# sourceMappingURL=document-alteration-request.schema.js.map