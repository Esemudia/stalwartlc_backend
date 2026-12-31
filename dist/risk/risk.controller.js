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
exports.RiskController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const risk_item_schema_1 = require("./schemas/risk-item.schema");
const entity_schema_1 = require("../entities/schemas/entity.schema");
const obligation_schema_1 = require("../obligations/schemas/obligation.schema");
const licence_permit_schema_1 = require("../licences/schemas/licence-permit.schema");
const contract_schema_1 = require("../contracts/schemas/contract.schema");
const matter_schema_1 = require("../matters/schemas/matter.schema");
const request_context_1 = require("../auth/request-context");
let RiskController = class RiskController {
    riskModel;
    entityModel;
    obligationModel;
    licenceModel;
    contractModel;
    matterModel;
    constructor(riskModel, entityModel, obligationModel, licenceModel, contractModel, matterModel) {
        this.riskModel = riskModel;
        this.entityModel = entityModel;
        this.obligationModel = obligationModel;
        this.licenceModel = licenceModel;
        this.contractModel = contractModel;
        this.matterModel = matterModel;
    }
    computeRating(likelihood, impact) {
        const score = likelihood * impact;
        if (score >= 16)
            return 'critical';
        if (score >= 10)
            return 'high';
        if (score >= 5)
            return 'medium';
        return 'low';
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
        return this.riskModel.find(filter).populate('entityId', 'name').sort({ createdAt: -1 }).exec();
    }
    async create(dto, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can create risk items.');
        }
        const ent = mongoose_2.Types.ObjectId.isValid(dto.entityId)
            ? await this.entityModel.findById(dto.entityId).select('clientId').exec()
            : null;
        const likelihood = Math.min(5, Math.max(1, Number(dto.likelihood) || 3));
        const impact = Math.min(5, Math.max(1, Number(dto.impact) || 3));
        return this.riskModel.create({
            ...dto,
            entityId: new mongoose_2.Types.ObjectId(dto.entityId),
            clientId: ent?.clientId,
            likelihood,
            impact,
            rating: dto.rating || this.computeRating(likelihood, impact),
            reviewedBy: req?.user?.email,
        });
    }
    async update(id, dto, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can update risk items.');
        }
        return this.riskModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    }
    async executiveSummary(req, entityId, clientId) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        if ((0, request_context_1.isExternalRole)(role)) {
            return {
                entitiesCount: 0,
                activeMattersCount: 0,
                obligations: { total: 0, overdue: 0, dueSoon: 0, completed: 0 },
                licences: { total: 0, expiringSoon: 0 },
                contracts: { total: 0, inDefault: 0 },
                risks: { total: 0, criticalOrHigh: 0 },
            };
        }
        const scope = {};
        const targetClientId = (0, request_context_1.isClientRole)(role) && authUser?.clientId
            ? authUser.clientId
            : clientId && mongoose_2.Types.ObjectId.isValid(clientId)
                ? clientId
                : undefined;
        if (targetClientId) {
            scope.clientId = new mongoose_2.Types.ObjectId(targetClientId);
        }
        if (entityId && mongoose_2.Types.ObjectId.isValid(entityId)) {
            scope.entityId = new mongoose_2.Types.ObjectId(entityId);
        }
        const [entitiesCount, activeMattersCount, obligations, licences, contracts, risks] = await Promise.all([
            this.entityModel.countDocuments(targetClientId ? { clientId: new mongoose_2.Types.ObjectId(targetClientId) } : {}).exec(),
            this.matterModel.countDocuments({
                ...(targetClientId ? { clientId: new mongoose_2.Types.ObjectId(targetClientId) } : {}),
                status: { $not: /^archived$/i },
            }).exec(),
            this.obligationModel.find(scope).select('status dataConfidence').exec(),
            this.licenceModel.find(scope).select('expiryDate status').exec(),
            this.contractModel.find(scope).select('status').exec(),
            this.riskModel.find(scope).select('rating status dataConfidence').exec(),
        ]);
        const now = Date.now();
        const in90Days = now + 90 * 24 * 60 * 60 * 1000;
        return {
            entitiesCount,
            activeMattersCount,
            obligations: {
                total: obligations.length,
                overdue: obligations.filter((o) => o.status === 'overdue').length,
                dueSoon: obligations.filter((o) => o.status === 'due_soon').length,
                completed: obligations.filter((o) => o.status === 'completed').length,
            },
            licences: {
                total: licences.length,
                expiringSoon: licences.filter((l) => new Date(l.expiryDate).getTime() <= in90Days && l.status !== 'expired').length,
            },
            contracts: {
                total: contracts.length,
                inDefault: contracts.filter((c) => c.status === 'default_notice').length,
            },
            risks: {
                total: risks.length,
                criticalOrHigh: risks.filter((r) => ['critical', 'high'].includes(r.rating) && r.status !== 'closed').length,
            },
        };
    }
    async exportReport(req, entityId) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        if ((0, request_context_1.isExternalRole)(role)) {
            throw new common_1.ForbiddenException('External partners cannot export firm compliance reports.');
        }
        const scope = {};
        if ((0, request_context_1.isClientRole)(role) && authUser?.clientId) {
            scope.clientId = new mongoose_2.Types.ObjectId(authUser.clientId);
        }
        if (entityId && mongoose_2.Types.ObjectId.isValid(entityId)) {
            scope.entityId = new mongoose_2.Types.ObjectId(entityId);
        }
        const [obligations, licences, contracts, risks] = await Promise.all([
            this.obligationModel.find(scope).populate('entityId', 'name').sort({ legalDeadline: 1 }).exec(),
            this.licenceModel.find(scope).populate('entityId', 'name').sort({ expiryDate: 1 }).exec(),
            this.contractModel.find(scope).populate('entityId', 'name').sort({ createdAt: -1 }).exec(),
            this.riskModel.find(scope).populate('entityId', 'name').sort({ createdAt: -1 }).exec(),
        ]);
        return {
            generatedAt: new Date().toISOString(),
            preparedBy: 'Stalwart Law Consult',
            disclaimer: 'Verified records have been independently validated by Stalwart Law Consult; client-supplied records await verification.',
            verifiedObligations: obligations.filter((o) => (o.dataConfidence || 'verified') === 'verified'),
            clientSuppliedObligations: obligations.filter((o) => o.dataConfidence === 'client_supplied'),
            licences,
            contracts,
            verifiedRisks: risks.filter((r) => (r.dataConfidence || 'verified') === 'verified'),
            clientSuppliedRisks: risks.filter((r) => r.dataConfidence === 'client_supplied'),
        };
    }
};
exports.RiskController = RiskController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('entityId')),
    __param(2, (0, common_1.Query)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], RiskController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], RiskController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], RiskController.prototype, "update", null);
__decorate([
    (0, common_1.Get)('executive-summary'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('entityId')),
    __param(2, (0, common_1.Query)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], RiskController.prototype, "executiveSummary", null);
__decorate([
    (0, common_1.Get)('export-report'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('entityId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], RiskController.prototype, "exportReport", null);
exports.RiskController = RiskController = __decorate([
    (0, common_1.Controller)('api/v1/risk'),
    __param(0, (0, mongoose_1.InjectModel)(risk_item_schema_1.RiskItem.name)),
    __param(1, (0, mongoose_1.InjectModel)(entity_schema_1.Entity.name)),
    __param(2, (0, mongoose_1.InjectModel)(obligation_schema_1.Obligation.name)),
    __param(3, (0, mongoose_1.InjectModel)(licence_permit_schema_1.LicencePermit.name)),
    __param(4, (0, mongoose_1.InjectModel)(contract_schema_1.Contract.name)),
    __param(5, (0, mongoose_1.InjectModel)(matter_schema_1.Matter.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], RiskController);
//# sourceMappingURL=risk.controller.js.map