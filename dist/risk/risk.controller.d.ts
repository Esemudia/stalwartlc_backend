import { Model, Types } from 'mongoose';
import { RiskItem } from './schemas/risk-item.schema';
import { Entity } from '../entities/schemas/entity.schema';
import { Obligation } from '../obligations/schemas/obligation.schema';
import { LicencePermit } from '../licences/schemas/licence-permit.schema';
import { Contract } from '../contracts/schemas/contract.schema';
import { Matter } from '../matters/schemas/matter.schema';
export declare class RiskController {
    private riskModel;
    private entityModel;
    private obligationModel;
    private licenceModel;
    private contractModel;
    private matterModel;
    constructor(riskModel: Model<RiskItem>, entityModel: Model<Entity>, obligationModel: Model<Obligation>, licenceModel: Model<LicencePermit>, contractModel: Model<Contract>, matterModel: Model<Matter>);
    private computeRating;
    findAll(req: any, entityId?: string, clientId?: string): Promise<(import("mongoose").Document<unknown, {}, RiskItem, {}, import("mongoose").DefaultSchemaOptions> & RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    create(dto: any, req: any): Promise<import("mongoose").Document<unknown, {}, RiskItem, {}, import("mongoose").DefaultSchemaOptions> & RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    update(id: string, dto: any, req: any): Promise<(import("mongoose").Document<unknown, {}, RiskItem, {}, import("mongoose").DefaultSchemaOptions> & RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    executiveSummary(req: any, entityId?: string, clientId?: string): Promise<{
        entitiesCount: number;
        activeMattersCount: number;
        obligations: {
            total: number;
            overdue: number;
            dueSoon: number;
            completed: number;
        };
        licences: {
            total: number;
            expiringSoon: number;
        };
        contracts: {
            total: number;
            inDefault: number;
        };
        risks: {
            total: number;
            criticalOrHigh: number;
        };
    }>;
    exportReport(req: any, entityId?: string): Promise<{
        generatedAt: string;
        preparedBy: string;
        disclaimer: string;
        verifiedObligations: (import("mongoose").Document<unknown, {}, Obligation, {}, import("mongoose").DefaultSchemaOptions> & Obligation & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        })[];
        clientSuppliedObligations: (import("mongoose").Document<unknown, {}, Obligation, {}, import("mongoose").DefaultSchemaOptions> & Obligation & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        })[];
        licences: (import("mongoose").Document<unknown, {}, LicencePermit, {}, import("mongoose").DefaultSchemaOptions> & LicencePermit & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        })[];
        contracts: (import("mongoose").Document<unknown, {}, Contract, {}, import("mongoose").DefaultSchemaOptions> & Contract & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        })[];
        verifiedRisks: (import("mongoose").Document<unknown, {}, RiskItem, {}, import("mongoose").DefaultSchemaOptions> & RiskItem & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        })[];
        clientSuppliedRisks: (import("mongoose").Document<unknown, {}, RiskItem, {}, import("mongoose").DefaultSchemaOptions> & RiskItem & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        })[];
    }>;
}
