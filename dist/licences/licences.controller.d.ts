import { Model, Types } from 'mongoose';
import { LicencePermit } from './schemas/licence-permit.schema';
import { Entity } from '../entities/schemas/entity.schema';
import { ObligationsService } from '../obligations/obligations.service';
export declare class LicencesController {
    private licenceModel;
    private entityModel;
    private readonly obligationsService;
    constructor(licenceModel: Model<LicencePermit>, entityModel: Model<Entity>, obligationsService: ObligationsService);
    findAll(req: any, entityId?: string, clientId?: string): Promise<(import("mongoose").Document<unknown, {}, LicencePermit, {}, import("mongoose").DefaultSchemaOptions> & LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    create(dto: any, req: any): Promise<import("mongoose").Document<unknown, {}, LicencePermit, {}, import("mongoose").DefaultSchemaOptions> & LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, dto: any, req: any): Promise<(import("mongoose").Document<unknown, {}, LicencePermit, {}, import("mongoose").DefaultSchemaOptions> & LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
}
