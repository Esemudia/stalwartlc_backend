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
exports.ContractsController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const contract_schema_1 = require("./schemas/contract.schema");
const entity_schema_1 = require("../entities/schemas/entity.schema");
const obligations_service_1 = require("../obligations/obligations.service");
const request_context_1 = require("../auth/request-context");
let ContractsController = class ContractsController {
    contractModel;
    entityModel;
    obligationsService;
    constructor(contractModel, entityModel, obligationsService) {
        this.contractModel = contractModel;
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
        return this.contractModel
            .find(filter)
            .populate('entityId', 'name')
            .sort({ createdAt: -1 })
            .exec();
    }
    async create(dto, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can create contracts.');
        }
        const ent = mongoose_2.Types.ObjectId.isValid(dto.entityId)
            ? await this.entityModel.findById(dto.entityId).select('clientId').exec()
            : null;
        return this.contractModel.create({
            ...dto,
            entityId: new mongoose_2.Types.ObjectId(dto.entityId),
            clientId: ent?.clientId,
        });
    }
    async addClause(id, clause, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Permission denied.');
        }
        const contract = await this.contractModel.findById(id).exec();
        if (!contract)
            throw new common_1.NotFoundException('Contract not found.');
        contract.clauses.push(clause);
        if (clause.dueDate) {
            await this.obligationsService.createObligation({
                entityId: String(contract.entityId),
                clientId: contract.clientId ? String(contract.clientId) : undefined,
                engagementId: contract.engagementId ? String(contract.engagementId) : undefined,
                sourceType: 'contract',
                sourceId: contract._id,
                title: `[Contract Clause ${clause.clauseRef}] ${clause.obligationSummary}`,
                legalDeadline: clause.dueDate,
            });
        }
        return contract.save();
    }
    async recordDefault(id, body, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Permission denied.');
        }
        const contract = await this.contractModel.findById(id).exec();
        if (!contract)
            throw new common_1.NotFoundException('Contract not found.');
        const noticeDate = body.noticeDate ? new Date(body.noticeDate) : new Date();
        const days = Math.max(1, Number(body.curePeriodDays) || 14);
        const cureDeadline = new Date(noticeDate.getTime() + days * 24 * 60 * 60 * 1000);
        contract.defaults.push({
            noticeDate,
            curePeriodDays: days,
            cureDeadline,
            description: body.description,
            status: 'open',
        });
        contract.status = 'default_notice';
        await contract.save();
        await this.obligationsService.createObligation({
            entityId: String(contract.entityId),
            clientId: contract.clientId ? String(contract.clientId) : undefined,
            engagementId: contract.engagementId ? String(contract.engagementId) : undefined,
            sourceType: 'contract',
            sourceId: contract._id,
            title: `[Default Cure Deadline] ${contract.title}: ${body.description}`,
            legalDeadline: cureDeadline,
        });
        return contract;
    }
    async addIssue(id, issue, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Permission denied.');
        }
        const contract = await this.contractModel.findById(id).exec();
        if (!contract)
            throw new common_1.NotFoundException('Contract not found.');
        contract.issuesAndDecisions.push({
            ...issue,
            decidedBy: issue.decision ? req?.user?.email : undefined,
            decidedAt: issue.decision ? new Date() : undefined,
            status: issue.status || (issue.decision ? 'decided' : 'open'),
        });
        return contract.save();
    }
    async update(id, dto, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Permission denied.');
        }
        return this.contractModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    }
    async addChecklistItem(id, item, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Permission denied.');
        }
        const contract = await this.contractModel.findById(id).exec();
        if (!contract)
            throw new common_1.NotFoundException('Contract not found.');
        contract.transactionChecklist = [
            ...(contract.transactionChecklist || []),
            {
                title: item.title,
                phase: item.phase || contract.transactionPhase || 'due_diligence',
                dependency: item.dependency,
                owner: item.owner || req?.user?.email,
                status: item.status || 'pending',
            },
        ];
        return contract.save();
    }
    async toggleChecklistItem(id, itemIndex, body, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Permission denied.');
        }
        const contract = await this.contractModel.findById(id).exec();
        if (!contract)
            throw new common_1.NotFoundException('Contract not found.');
        const idx = Number(itemIndex);
        if (!contract.transactionChecklist || !contract.transactionChecklist[idx]) {
            throw new common_1.NotFoundException('Checklist item not found.');
        }
        contract.transactionChecklist[idx].status = body.status || 'completed';
        return contract.save();
    }
};
exports.ContractsController = ContractsController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Query)('entityId')),
    __param(2, (0, common_1.Query)('clientId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "create", null);
__decorate([
    (0, common_1.Post)(':id/clauses'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "addClause", null);
__decorate([
    (0, common_1.Post)(':id/defaults'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "recordDefault", null);
__decorate([
    (0, common_1.Post)(':id/issues'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "addIssue", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/checklist'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "addChecklistItem", null);
__decorate([
    (0, common_1.Patch)(':id/checklist/:itemIndex'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('itemIndex')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object, Object]),
    __metadata("design:returntype", Promise)
], ContractsController.prototype, "toggleChecklistItem", null);
exports.ContractsController = ContractsController = __decorate([
    (0, common_1.Controller)('api/v1/contracts'),
    __param(0, (0, mongoose_1.InjectModel)(contract_schema_1.Contract.name)),
    __param(1, (0, mongoose_1.InjectModel)(entity_schema_1.Entity.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        obligations_service_1.ObligationsService])
], ContractsController);
//# sourceMappingURL=contracts.controller.js.map