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
exports.WorkflowApprovalService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const approval_schema_1 = require("./schemas/approval.schema");
const request_context_1 = require("../auth/request-context");
let WorkflowApprovalService = class WorkflowApprovalService {
    approvalModel;
    constructor(approvalModel) {
        this.approvalModel = approvalModel;
    }
    async submitApproval(dto) {
        const payload = {
            sourceType: dto.sourceType || 'document',
            title: dto.title,
            requestedBy: new mongoose_2.Types.ObjectId(dto.requestedBy),
            status: 'pending',
            requestedAt: new Date(),
            comments: dto.comment ? [dto.comment] : [],
        };
        if (dto.documentId && mongoose_2.Types.ObjectId.isValid(dto.documentId)) {
            payload.documentId = new mongoose_2.Types.ObjectId(dto.documentId);
            if (!dto.sourceId)
                payload.sourceId = payload.documentId;
        }
        if (dto.sourceId && mongoose_2.Types.ObjectId.isValid(dto.sourceId)) {
            payload.sourceId = new mongoose_2.Types.ObjectId(dto.sourceId);
        }
        if (dto.entityId && mongoose_2.Types.ObjectId.isValid(dto.entityId)) {
            payload.entityId = new mongoose_2.Types.ObjectId(dto.entityId);
        }
        if (dto.engagementId && mongoose_2.Types.ObjectId.isValid(dto.engagementId)) {
            payload.engagementId = new mongoose_2.Types.ObjectId(dto.engagementId);
        }
        if (dto.assignedReviewerId && mongoose_2.Types.ObjectId.isValid(dto.assignedReviewerId)) {
            payload.assignedReviewerId = new mongoose_2.Types.ObjectId(dto.assignedReviewerId);
        }
        return this.approvalModel.create(payload);
    }
    async decideApproval(id, reviewerId, reviewerRole, decision, decisionNotes) {
        const existing = await this.approvalModel.findById(id).exec();
        if (!existing)
            throw new common_1.NotFoundException('Approval record not found.');
        if (!(0, request_context_1.isAdminRole)(reviewerRole) &&
            existing.assignedReviewerId &&
            String(existing.assignedReviewerId) !== String(reviewerId)) {
            throw new common_1.ForbiddenException('You are not authorized to decide this approval.');
        }
        existing.status = decision;
        existing.reviewedAt = new Date();
        if (mongoose_2.Types.ObjectId.isValid(reviewerId)) {
            existing.reviewedBy = new mongoose_2.Types.ObjectId(reviewerId);
        }
        if (decisionNotes) {
            existing.decisionNotes = decisionNotes;
            existing.comments = [...(existing.comments || []), decisionNotes];
        }
        return existing.save();
    }
    async listApprovals(filter = {}) {
        const query = {};
        if (filter.status)
            query.status = filter.status;
        if (filter.sourceType)
            query.sourceType = filter.sourceType;
        if (filter.entityId && mongoose_2.Types.ObjectId.isValid(filter.entityId)) {
            query.entityId = new mongoose_2.Types.ObjectId(filter.entityId);
        }
        return this.approvalModel.find(query).sort({ createdAt: -1 }).exec();
    }
};
exports.WorkflowApprovalService = WorkflowApprovalService;
exports.WorkflowApprovalService = WorkflowApprovalService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(approval_schema_1.Approval.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], WorkflowApprovalService);
//# sourceMappingURL=workflow-approval.service.js.map