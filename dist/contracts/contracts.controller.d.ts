import { Model, Types } from 'mongoose';
import { Contract } from './schemas/contract.schema';
import { Entity } from '../entities/schemas/entity.schema';
import { ObligationsService } from '../obligations/obligations.service';
export declare class ContractsController {
    private contractModel;
    private entityModel;
    private readonly obligationsService;
    constructor(contractModel: Model<Contract>, entityModel: Model<Entity>, obligationsService: ObligationsService);
    findAll(req: any, entityId?: string, clientId?: string): Promise<(import("mongoose").Document<unknown, {}, Contract, {}, import("mongoose").DefaultSchemaOptions> & Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    create(dto: any, req: any): Promise<import("mongoose").Document<unknown, {}, Contract, {}, import("mongoose").DefaultSchemaOptions> & Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    addClause(id: string, clause: any, req: any): Promise<import("mongoose").Document<unknown, {}, Contract, {}, import("mongoose").DefaultSchemaOptions> & Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    recordDefault(id: string, body: {
        noticeDate?: string;
        curePeriodDays: number;
        description: string;
    }, req: any): Promise<import("mongoose").Document<unknown, {}, Contract, {}, import("mongoose").DefaultSchemaOptions> & Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    addIssue(id: string, issue: any, req: any): Promise<import("mongoose").Document<unknown, {}, Contract, {}, import("mongoose").DefaultSchemaOptions> & Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, dto: any, req: any): Promise<(import("mongoose").Document<unknown, {}, Contract, {}, import("mongoose").DefaultSchemaOptions> & Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    addChecklistItem(id: string, item: any, req: any): Promise<import("mongoose").Document<unknown, {}, Contract, {}, import("mongoose").DefaultSchemaOptions> & Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    toggleChecklistItem(id: string, itemIndex: string, body: {
        status: string;
    }, req: any): Promise<import("mongoose").Document<unknown, {}, Contract, {}, import("mongoose").DefaultSchemaOptions> & Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
}
