import { Model, Types } from 'mongoose';
import { Response } from 'express';
import { RegulatoryUpdate } from './schemas/regulatory-update.schema';
import { ObligationRule } from '../obligations/schemas/obligation-rule.schema';
import { Obligation } from '../obligations/schemas/obligation.schema';
export declare class IntelligenceController {
    private updateModel;
    private ruleModel;
    private obligationModel;
    constructor(updateModel: Model<RegulatoryUpdate>, ruleModel: Model<ObligationRule>, obligationModel: Model<Obligation>);
    listUpdates(): Promise<(import("mongoose").Document<unknown, {}, RegulatoryUpdate, {}, import("mongoose").DefaultSchemaOptions> & RegulatoryUpdate & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    createUpdate(dto: any, req: any): Promise<import("mongoose").Document<unknown, {}, RegulatoryUpdate, {}, import("mongoose").DefaultSchemaOptions> & RegulatoryUpdate & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    verifyAndActivate(id: string, body: {
        ruleType?: string;
        leadDays?: number;
    }, req: any): Promise<{
        update: import("mongoose").Document<unknown, {}, RegulatoryUpdate, {}, import("mongoose").DefaultSchemaOptions> & RegulatoryUpdate & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
        rule: import("mongoose").Document<unknown, {}, ObligationRule, {}, import("mongoose").DefaultSchemaOptions> & ObligationRule & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
    }>;
    getIntegrationsStatus(): {
        calendarIcsFeed: {
            enabled: boolean;
            endpoint: string;
        };
        whatsappWebhook: {
            enabled: boolean;
        };
        smsWebhook: {
            enabled: boolean;
        };
        eSignatureProvider: {
            enabled: boolean;
        };
        paymentGateway: {
            enabled: boolean;
        };
    };
    exportIcsFeed(req: any, res: Response): Promise<Response<any, Record<string, any>>>;
}
