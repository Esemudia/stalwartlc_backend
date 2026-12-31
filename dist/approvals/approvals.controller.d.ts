import { Model } from 'mongoose';
import { Approval } from './schemas/approval.schema';
import { WorkflowApprovalService } from './workflow-approval.service';
export declare class ApprovalsController {
    private readonly model;
    private readonly workflowApprovalService;
    constructor(model: Model<Approval>, workflowApprovalService: WorkflowApprovalService);
    create(createDto: any, req: any): Promise<import("mongoose").Document<unknown, {}, Approval, {}, import("mongoose").DefaultSchemaOptions> & Approval & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    decide(id: string, body: {
        decision: 'approved' | 'rejected';
        decisionNotes?: string;
    }, req: any): Promise<import("mongoose").Document<unknown, {}, Approval, {}, import("mongoose").DefaultSchemaOptions> & Approval & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(status?: string, sourceType?: string, entityId?: string): Promise<(import("mongoose").Document<unknown, {}, Approval, {}, import("mongoose").DefaultSchemaOptions> & Approval & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string): Promise<(import("mongoose").Document<unknown, {}, Approval, {}, import("mongoose").DefaultSchemaOptions> & Approval & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    update(id: string, updateDto: any): Promise<(import("mongoose").Document<unknown, {}, Approval, {}, import("mongoose").DefaultSchemaOptions> & Approval & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    remove(id: string): Promise<(import("mongoose").Document<unknown, {}, Approval, {}, import("mongoose").DefaultSchemaOptions> & Approval & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
}
