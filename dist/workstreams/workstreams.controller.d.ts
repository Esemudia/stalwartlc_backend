import { Model, Types } from 'mongoose';
import { Workstream } from './schemas/workstream.schema';
import { Matter } from '../matters/schemas/matter.schema';
export declare class WorkstreamsController {
    private workstreamModel;
    private matterModel;
    constructor(workstreamModel: Model<Workstream>, matterModel: Model<Matter>);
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
    publishToClient(id: string, req: any): Promise<(import("mongoose").Document<unknown, {}, Workstream, {}, import("mongoose").DefaultSchemaOptions> & Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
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
