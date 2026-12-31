import { Model, Types } from 'mongoose';
import { Workstream } from './schemas/workstream.schema';
import { Matter } from '../matters/schemas/matter.schema';
import { Task } from '../tasks/schemas/task.schema';
import { Event } from '../events/schemas/event.schema';
import { User } from '../users/schemas/user.schema';
import { ExternalInvitation } from '../external-organisations/schemas/external-invitation.schema';
import { AuditLog } from '../audit/schemas/auditlog.schema';
export declare class WorkstreamsController {
    private workstreamModel;
    private matterModel;
    private taskModel;
    private eventModel;
    private userModel;
    private inviteModel;
    private auditLogModel;
    constructor(workstreamModel: Model<Workstream>, matterModel: Model<Matter>, taskModel: Model<Task>, eventModel: Model<Event>, userModel: Model<User>, inviteModel: Model<ExternalInvitation>, auditLogModel: Model<AuditLog>);
    findAll(req: any, engagementId?: string): Promise<(import("mongoose").Document<unknown, {}, Workstream, {}, import("mongoose").DefaultSchemaOptions> & Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    create(dto: any, req: any): Promise<import("mongoose").Document<unknown, {}, Workstream, {}, import("mongoose").DefaultSchemaOptions> & Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, dto: any, req: any): Promise<(import("mongoose").Document<unknown, {}, Workstream, {}, import("mongoose").DefaultSchemaOptions> & Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    addMilestone(id: string, body: any, req: any): Promise<import("mongoose").Document<unknown, {}, Workstream, {}, import("mongoose").DefaultSchemaOptions> & Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    updateMilestone(id: string, idx: string, body: any, req: any): Promise<import("mongoose").Document<unknown, {}, Workstream, {}, import("mongoose").DefaultSchemaOptions> & Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    updateFees(id: string, body: any, req: any): Promise<import("mongoose").Document<unknown, {}, Workstream, {}, import("mongoose").DefaultSchemaOptions> & Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    addCoordinationMeeting(id: string, body: any, req: any): Promise<import("mongoose").Document<unknown, {}, Workstream, {}, import("mongoose").DefaultSchemaOptions> & Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    publishToClient(id: string, req: any): Promise<(import("mongoose").Document<unknown, {}, Workstream, {}, import("mongoose").DefaultSchemaOptions> & Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    leadCounselDashboard(matterId: string, req: any): Promise<{
        matterId: Types.ObjectId;
        engagementMode: string;
        workstreamCount: number;
        participatingOrganisationsCount: number;
        milestones: {
            total: number;
            completed: number;
            overdue: number;
        };
        financials: {
            totalBudget: number;
            totalAccrued: number;
            totalBilled: number;
            totalPaid: number;
        };
        workstreams: (import("mongoose").Document<unknown, {}, Workstream, {}, import("mongoose").DefaultSchemaOptions> & Workstream & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        })[];
    }>;
    offboardMandate(matterId: string, req: any): Promise<{
        closedAt: string;
        matterNumber: string;
        title: string;
        revokedSessions: number;
        notice: string;
        totalBudget: number;
        totalBilled: number;
        totalPaid: number;
    }>;
    exportCloseout(matterId: string, req: any): Promise<{
        generatedAt: string;
        matter: {
            id: Types.ObjectId;
            matterNumber: string;
            title: string;
            status: string;
        };
        totalBudget: number;
        totalBilled: number;
        workstreams: (import("mongoose").Document<unknown, {}, Workstream, {}, import("mongoose").DefaultSchemaOptions> & Workstream & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        })[];
    }>;
}
