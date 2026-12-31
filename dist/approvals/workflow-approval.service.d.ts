import { Model, Types } from 'mongoose';
import { Approval } from './schemas/approval.schema';
export declare class WorkflowApprovalService {
    private readonly approvalModel;
    constructor(approvalModel: Model<Approval>);
    submitApproval(dto: {
        sourceType?: string;
        sourceId?: string;
        documentId?: string;
        entityId?: string;
        engagementId?: string;
        title?: string;
        requestedBy: string;
        assignedReviewerId?: string;
        comment?: string;
    }): Promise<import("mongoose").Document<unknown, {}, Approval, {}, import("mongoose").DefaultSchemaOptions> & Approval & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    decideApproval(id: string, reviewerId: string, reviewerRole: string, decision: 'approved' | 'rejected', decisionNotes?: string): Promise<import("mongoose").Document<unknown, {}, Approval, {}, import("mongoose").DefaultSchemaOptions> & Approval & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    listApprovals(filter?: {
        status?: string;
        sourceType?: string;
        entityId?: string;
    }): Promise<(import("mongoose").Document<unknown, {}, Approval, {}, import("mongoose").DefaultSchemaOptions> & Approval & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
}
