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
exports.ObligationsController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const obligation_schema_1 = require("./schemas/obligation.schema");
const regulator_schema_1 = require("./schemas/regulator.schema");
const obligation_rule_schema_1 = require("./schemas/obligation-rule.schema");
const obligations_service_1 = require("./obligations.service");
const request_context_1 = require("../auth/request-context");
let ObligationsController = class ObligationsController {
    obligationModel;
    regulatorModel;
    ruleModel;
    obligationsService;
    constructor(obligationModel, regulatorModel, ruleModel, obligationsService) {
        this.obligationModel = obligationModel;
        this.regulatorModel = regulatorModel;
        this.ruleModel = ruleModel;
        this.obligationsService = obligationsService;
    }
    async listRegulators() {
        return this.regulatorModel.find().sort({ name: 1 }).exec();
    }
    async createRegulator(dto, req) {
        if (!(0, request_context_1.isAdminRole)(req?.user?.role)) {
            throw new common_1.ForbiddenException('Only administrators can configure regulators.');
        }
        return this.regulatorModel.create(dto);
    }
    async listRules() {
        return this.ruleModel.find().populate('regulatorId', 'name jurisdiction').sort({ title: 1 }).exec();
    }
    async createRule(dto, req) {
        if (!(0, request_context_1.isAdminRole)(req?.user?.role)) {
            throw new common_1.ForbiddenException('Only administrators can configure obligation rules.');
        }
        return this.ruleModel.create(dto);
    }
    async findAll(req, entityId, clientId, status) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        if ((0, request_context_1.isExternalRole)(role)) {
            return [];
        }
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
        if (status) {
            filter.status = status;
        }
        return this.obligationModel
            .find(filter)
            .populate('entityId', 'name rcNumber')
            .populate('regulatorId', 'name')
            .sort({ legalDeadline: 1 })
            .exec();
    }
    async create(dto, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can create obligations.');
        }
        return this.obligationsService.createObligation(dto);
    }
    async extend(id, body, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can extend deadlines.');
        }
        return this.obligationsService.extendObligation(id, body.newDeadline, body.reason, req?.user?.email || 'Administrator');
    }
    async close(id, body, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can close obligations.');
        }
        return this.obligationsService.closeWithEvidence(id, body.evidenceDocIds || [], body.closureNotes, Boolean(body.overrideWithoutEvidence && (0, request_context_1.isAdminRole)(role)));
    }
};
exports.ObligationsController = ObligationsController;
__decorate([
    (0, common_1.Get)('regulators'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ObligationsController.prototype, "listRegulators", null);
__decorate([
    (0, common_1.Post)('regulators'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ObligationsController.prototype, "createRegulator", null);
__decorate([
    (0, common_1.Get)('rules'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ObligationsController.prototype, "listRules", null);
__decorate([
    (0, common_1.Post)('rules'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ObligationsController.prototype, "createRule", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('entityId')),
    __param(2, (0, common_1.Query)('clientId')),
    __param(3, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String]),
    __metadata("design:returntype", Promise)
], ObligationsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ObligationsController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id/extend'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ObligationsController.prototype, "extend", null);
__decorate([
    (0, common_1.Post)(':id/close'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ObligationsController.prototype, "close", null);
exports.ObligationsController = ObligationsController = __decorate([
    (0, common_1.Controller)('api/v1/obligations'),
    __param(0, (0, mongoose_1.InjectModel)(obligation_schema_1.Obligation.name)),
    __param(1, (0, mongoose_1.InjectModel)(regulator_schema_1.Regulator.name)),
    __param(2, (0, mongoose_1.InjectModel)(obligation_rule_schema_1.ObligationRule.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        obligations_service_1.ObligationsService])
], ObligationsController);
//# sourceMappingURL=obligations.controller.js.map