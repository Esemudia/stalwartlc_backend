import { Model, Types } from 'mongoose';
import { Entity } from './schemas/entity.schema';
import { EntitiesService } from './entities.service';
export declare class EntitiesController {
    private readonly entityModel;
    private readonly entitiesService;
    constructor(entityModel: Model<Entity>, entitiesService: EntitiesService);
    migrateDefaults(req: any): Promise<{
        createdEntities: number;
        linkedMatters: number;
    }>;
    findAll(req: any, clientId?: string): Promise<(import("mongoose").Document<unknown, {}, Entity, {}, import("mongoose").DefaultSchemaOptions> & Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string, req: any): Promise<import("mongoose").Document<unknown, {}, Entity, {}, import("mongoose").DefaultSchemaOptions> & Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    create(dto: any, req: any): Promise<import("mongoose").Document<unknown, {}, Entity, {}, import("mongoose").DefaultSchemaOptions> & Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, dto: any, req: any): Promise<import("mongoose").Document<unknown, {}, Entity, {}, import("mongoose").DefaultSchemaOptions> & Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    remove(id: string, req: any): Promise<(import("mongoose").Document<unknown, {}, Entity, {}, import("mongoose").DefaultSchemaOptions> & Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
}
