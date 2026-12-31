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
    addConditionObligation(id: string, body: {
        title: string;
        legalDeadline: string;
        description?: string;
        riskRating?: string;
    }, req: any): Promise<import("../obligations/schemas/obligation.schema").Obligation>;
    recordRenewal(id: string, body: {
        status?: 'renewal_in_progress' | 'active';
        renewalSubmissionDate?: string;
        newExpiryDate?: string;
        replacementInstrumentRef?: string;
        notes?: string;
    }, req: any): Promise<import("mongoose").Document<unknown, {}, LicencePermit, {}, import("mongoose").DefaultSchemaOptions> & LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
}
