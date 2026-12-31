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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LicencesController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const licence_permit_schema_1 = require("./schemas/licence-permit.schema");
const entity_schema_1 = require("../entities/schemas/entity.schema");
const obligations_service_1 = require("../obligations/obligations.service");
const request_context_1 = require("../auth/request-context");
let LicencesController = class LicencesController {
    licenceModel;
    entityModel;
    obligationsService;
    constructor(licenceModel, entityModel, obligationsService) {
        this.licenceModel = licenceModel;
        this.entityModel = entityModel;
        this.obligationsService = obligationsService;
    }
    async findAll(req, entityId, clientId) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        if ((0, request_context_1.isExternalRole)(role))
            return [];
        const filter = {};
        if ((0, request_context_1.isClientRole)(role) && authUser?.clientId) {
            filter.clientId = new mongoose_2.Types.ObjectId(authUser.clientId);
        }
        else if (clientId && mongoose_2.Types.ObjectId.isValid(clientId)) {
            filter.clientId = new mongoose_2.Types.ObjectId(clientId);
        }
        if (entityId && mongoose_2.Types.ObjectId.isValid(entityId)) {
            filter.entityId = new mongoose_2.Types.ObjectId(entityId);
        }
        return this.licenceModel
            .find(filter)
            .populate('entityId', 'name rcNumber')
            .sort({ expiryDate: 1 })
            .exec();
    }
    async create(dto, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can register licences.');
        }
        const ent = mongoose_2.Types.ObjectId.isValid(dto.entityId)
            ? await this.entityModel.findById(dto.entityId).select('clientId').exec()
            : null;
        const expiryDate = new Date(dto.expiryDate);
        const renewalApplicationDeadline = dto.renewalApplicationDeadline
            ? new Date(dto.renewalApplicationDeadline)
            : new Date(expiryDate.getTime() - 90 * 24 * 60 * 60 * 1000);
        const internalPrepDate = dto.internalPrepDate
            ? new Date(dto.internalPrepDate)
            : new Date(renewalApplicationDeadline.getTime() - 30 * 24 * 60 * 60 * 1000);
        const created = await this.licenceModel.create({
            ...dto,
            entityId: new mongoose_2.Types.ObjectId(dto.entityId),
            clientId: ent?.clientId,
            expiryDate,
            renewalApplicationDeadline,
            internalPrepDate,
        });
        const ownerId = mongoose_2.Types.ObjectId.isValid(req?.user?.userId) ? req.user.userId : undefined;
        await Promise.all([
            this.obligationsService.createObligation({
                entityId: String(created.entityId),
                clientId: created.clientId ? String(created.clientId) : undefined,
                sourceType: 'licence',
                sourceId: created._id,
                title: `[Prep] ${created.instrumentType}: ${created.title}`,
                legalDeadline: internalPrepDate,
                ownerId,
            }),
            this.obligationsService.createObligation({
                entityId: String(created.entityId),
                clientId: created.clientId ? String(created.clientId) : undefined,
                sourceType: 'licence',
                sourceId: created._id,
                title: `[Renewal Application] ${created.instrumentType}: ${created.title}`,
                legalDeadline: renewalApplicationDeadline,
                ownerId,
            }),
            this.obligationsService.createObligation({
                entityId: String(created.entityId),
                clientId: created.clientId ? String(created.clientId) : undefined,
                sourceType: 'licence',
                sourceId: created._id,
                title: `[Expiry] ${created.instrumentType}: ${created.title}`,
                legalDeadline: expiryDate,
                ownerId,
            }),
        ]);
        return created;
    }
    async update(id, dto, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can update licences.');
        }
        return this.licenceModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    }
    async addConditionObligation(id, body, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Permission denied.');
        }
        const lic = await this.licenceModel.findById(id).exec();
        if (!lic)
            throw new common_1.ForbiddenException('Licence not found.');
        return this.obligationsService.createObligation({
            entityId: String(lic.entityId),
            clientId: lic.clientId ? String(lic.clientId) : undefined,
            sourceType: 'licence',
            sourceId: lic._id,
            title: `[${lic.instrumentType} Condition] ${body.title}`,
            description: body.description,
            legalDeadline: body.legalDeadline,
            riskRating: body.riskRating || 'medium',
            ownerId: mongoose_2.Types.ObjectId.isValid(req?.user?.userId) ? req.user.userId : undefined,
        });
    }
    async recordRenewal(id, body, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Permission denied.');
        }
        const lic = await this.licenceModel.findById(id).exec();
        if (!lic)
            throw new common_1.ForbiddenException('Licence not found.');
        if (body.status)
            lic.status = body.status;
        if (body.renewalSubmissionDate)
            lic.renewalSubmissionDate = new Date(body.renewalSubmissionDate);
        if (body.replacementInstrumentRef)
            lic.replacementInstrumentRef = body.replacementInstrumentRef;
        if (body.newExpiryDate)
            lic.expiryDate = new Date(body.newExpiryDate);
        lic.renewalAmendmentHistory = [
            ...(lic.renewalAmendmentHistory || []),
            {
                action: body.newExpiryDate ? 'renewed_or_extended' : 'renewal_submitted',
                date: new Date(),
                notes: body.notes || '',
                actor: req?.user?.email || 'Counsel',
            },
        ];
        return lic.save();
    }
};
exports.LicencesController = LicencesController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('entityId')),
    __param(2, (0, common_1.Query)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], LicencesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], LicencesController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], LicencesController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/conditions'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], LicencesController.prototype, "addConditionObligation", null);
__decorate([
    (0, common_1.Post)(':id/renew'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], LicencesController.prototype, "recordRenewal", null);
exports.LicencesController = LicencesController = __decorate([
    (0, common_1.Controller)('api/v1/licences'),
    __param(0, (0, mongoose_1.InjectModel)(licence_permit_schema_1.LicencePermit.name)),
    __param(1, (0, mongoose_1.InjectModel)(entity_schema_1.Entity.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        obligations_service_1.ObligationsService])
], LicencesController);
//# sourceMappingURL=licences.controller.js.map