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
exports.ApprovalsController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const approval_schema_1 = require("./schemas/approval.schema");
const workflow_approval_service_1 = require("./workflow-approval.service");
let ApprovalsController = class ApprovalsController {
    model;
    workflowApprovalService;
    constructor(model, workflowApprovalService) {
        this.model = model;
        this.workflowApprovalService = workflowApprovalService;
    }
    async create(createDto, req) {
        return this.workflowApprovalService.submitApproval({
            ...createDto,
            requestedBy: createDto.requestedBy || req?.user?.userId,
        });
    }
    async decide(id, body, req) {
        return this.workflowApprovalService.decideApproval(id, req?.user?.userId, req?.user?.role, body.decision, body.decisionNotes);
    }
    async findAll(status, sourceType, entityId) {
        return this.workflowApprovalService.listApprovals({ status, sourceType, entityId });
    }
    async findOne(id) {
        return await this.model.findById(id).exec();
    }
    async update(id, updateDto) {
        return await this.model.findByIdAndUpdate(id, updateDto, { new: true }).exec();
    }
    async remove(id) {
        return await this.model.findByIdAndDelete(id).exec();
    }
};
exports.ApprovalsController = ApprovalsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ApprovalsController.prototype, "create", null);
__decorate([
    (0, common_1.Post)(':id/decide'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ApprovalsController.prototype, "decide", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('status')),
    __param(1, (0, common_1.Query)('sourceType')),
    __param(2, (0, common_1.Query)('entityId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], ApprovalsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApprovalsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ApprovalsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ApprovalsController.prototype, "remove", null);
exports.ApprovalsController = ApprovalsController = __decorate([
    (0, common_1.Controller)('api/v1/approvals'),
    __param(0, (0, mongoose_1.InjectModel)(approval_schema_1.Approval.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        workflow_approval_service_1.WorkflowApprovalService])
], ApprovalsController);
//# sourceMappingURL=approvals.controller.js.map