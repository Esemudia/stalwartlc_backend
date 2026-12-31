import { Model, Types } from 'mongoose';
import { Obligation } from './schemas/obligation.schema';
import { Regulator } from './schemas/regulator.schema';
import { ObligationRule } from './schemas/obligation-rule.schema';
import { RegulatoryCorrespondence } from './schemas/regulatory-correspondence.schema';
import { ObligationsService } from './obligations.service';
export declare class ObligationsController {
    private readonly obligationModel;
    private readonly regulatorModel;
    private readonly ruleModel;
    private readonly correspondenceModel;
    private readonly obligationsService;
    constructor(obligationModel: Model<Obligation>, regulatorModel: Model<Regulator>, ruleModel: Model<ObligationRule>, correspondenceModel: Model<RegulatoryCorrespondence>, obligationsService: ObligationsService);
    listRegulators(): Promise<(import("mongoose").Document<unknown, {}, Regulator, {}, import("mongoose").DefaultSchemaOptions> & Regulator & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    createRegulator(dto: any, req: any): Promise<import("mongoose").Document<unknown, {}, Regulator, {}, import("mongoose").DefaultSchemaOptions> & Regulator & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    listRules(): Promise<(import("mongoose").Document<unknown, {}, ObligationRule, {}, import("mongoose").DefaultSchemaOptions> & ObligationRule & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    createRule(dto: any, req: any): Promise<import("mongoose").Document<unknown, {}, ObligationRule, {}, import("mongoose").DefaultSchemaOptions> & ObligationRule & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(req: any, entityId?: string, clientId?: string, status?: string): Promise<(import("mongoose").Document<unknown, {}, Obligation, {}, import("mongoose").DefaultSchemaOptions> & Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    create(dto: any, req: any): Promise<Obligation>;
    extend(id: string, body: {
        newDeadline: string;
        reason: string;
    }, req: any): Promise<import("mongoose").Document<unknown, {}, Obligation, {}, import("mongoose").DefaultSchemaOptions> & Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    close(id: string, body: {
        evidenceDocIds?: string[];
        closureNotes?: string;
        overrideWithoutEvidence?: boolean;
    }, req: any): Promise<import("mongoose").Document<unknown, {}, Obligation, {}, import("mongoose").DefaultSchemaOptions> & Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    advanceWorkflow(id: string, body: {
        workflowStage: string;
        filingDetails?: any;
    }, req: any): Promise<import("mongoose").Document<unknown, {}, Obligation, {}, import("mongoose").DefaultSchemaOptions> & Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    listCorrespondence(req: any, entityId?: string, clientId?: string): Promise<(import("mongoose").Document<unknown, {}, RegulatoryCorrespondence, {}, import("mongoose").DefaultSchemaOptions> & RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    createCorrespondence(dto: any, req: any): Promise<import("mongoose").Document<unknown, {}, RegulatoryCorrespondence, {}, import("mongoose").DefaultSchemaOptions> & RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
}
