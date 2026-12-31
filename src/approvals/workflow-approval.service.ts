import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Approval } from './schemas/approval.schema';
import { isAdminRole } from '../auth/request-context';

@Injectable()
export class WorkflowApprovalService {
  constructor(@InjectModel(Approval.name) private readonly approvalModel: Model<Approval>) {}

  async submitApproval(dto: {
    sourceType?: string;
    sourceId?: string;
    documentId?: string;
    entityId?: string;
    engagementId?: string;
    title?: string;
    requestedBy: string;
    assignedReviewerId?: string;
    comment?: string;
  }) {
    const payload: any = {
      sourceType: dto.sourceType || 'document',
      title: dto.title,
      requestedBy: new Types.ObjectId(dto.requestedBy),
      status: 'pending',
      requestedAt: new Date(),
      comments: dto.comment ? [dto.comment] : [],
    };
    if (dto.documentId && Types.ObjectId.isValid(dto.documentId)) {
      payload.documentId = new Types.ObjectId(dto.documentId);
      if (!dto.sourceId) payload.sourceId = payload.documentId;
    }
    if (dto.sourceId && Types.ObjectId.isValid(dto.sourceId)) {
      payload.sourceId = new Types.ObjectId(dto.sourceId);
    }
    if (dto.entityId && Types.ObjectId.isValid(dto.entityId)) {
      payload.entityId = new Types.ObjectId(dto.entityId);
    }
    if (dto.engagementId && Types.ObjectId.isValid(dto.engagementId)) {
      payload.engagementId = new Types.ObjectId(dto.engagementId);
    }
    if (dto.assignedReviewerId && Types.ObjectId.isValid(dto.assignedReviewerId)) {
      payload.assignedReviewerId = new Types.ObjectId(dto.assignedReviewerId);
    }
    return this.approvalModel.create(payload);
  }

  async decideApproval(
    id: string,
    reviewerId: string,
    reviewerRole: string,
    decision: 'approved' | 'rejected',
    decisionNotes?: string,
  ) {
    const existing = await this.approvalModel.findById(id).exec();
    if (!existing) throw new NotFoundException('Approval record not found.');

    if (
      !isAdminRole(reviewerRole) &&
      existing.assignedReviewerId &&
      String(existing.assignedReviewerId) !== String(reviewerId)
    ) {
      throw new ForbiddenException('You are not authorized to decide this approval.');
    }

    existing.status = decision;
    existing.reviewedAt = new Date();
    if (Types.ObjectId.isValid(reviewerId)) {
      existing.reviewedBy = new Types.ObjectId(reviewerId);
    }
    if (decisionNotes) {
      existing.decisionNotes = decisionNotes;
      existing.comments = [...(existing.comments || []), decisionNotes];
    }
    return existing.save();
  }

  async listApprovals(filter: { status?: string; sourceType?: string; entityId?: string } = {}) {
    const query: any = {};
    if (filter.status) query.status = filter.status;
    if (filter.sourceType) query.sourceType = filter.sourceType;
    if (filter.entityId && Types.ObjectId.isValid(filter.entityId)) {
      query.entityId = new Types.ObjectId(filter.entityId);
    }
    return this.approvalModel.find(query).sort({ createdAt: -1 }).exec();
  }
}
