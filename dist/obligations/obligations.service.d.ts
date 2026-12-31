import { OnModuleInit } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { Obligation } from './schemas/obligation.schema';
import { Regulator } from './schemas/regulator.schema';
import { ObligationRule } from './schemas/obligation-rule.schema';
import { RegulatoryCorrespondence } from './schemas/regulatory-correspondence.schema';
import { Task } from '../tasks/schemas/task.schema';
import { Entity } from '../entities/schemas/entity.schema';
import { NotificationService } from '../notifications/notification.service';
export declare class ObligationsService implements OnModuleInit {
    private readonly obligationModel;
    private readonly regulatorModel;
    private readonly ruleModel;
    private readonly correspondenceModel;
    private readonly taskModel;
    private readonly entityModel;
    private readonly notificationService;
    private readonly logger;
    constructor(obligationModel: Model<Obligation>, regulatorModel: Model<Regulator>, ruleModel: Model<ObligationRule>, correspondenceModel: Model<RegulatoryCorrespondence>, taskModel: Model<Task>, entityModel: Model<Entity>, notificationService: NotificationService);
    onModuleInit(): Promise<void>;
    createObligation(dto: any): Promise<Obligation>;
    extendObligation(id: string, newDeadlineRaw: string, reason: string, approvedBy: string): Promise<import("mongoose").Document<unknown, {}, Obligation, {}, import("mongoose").DefaultSchemaOptions> & Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    closeWithEvidence(id: string, evidenceDocIds: string[], closureNotes?: string, overrideWithoutEvidence?: boolean): Promise<import("mongoose").Document<unknown, {}, Obligation, {}, import("mongoose").DefaultSchemaOptions> & Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    advanceWorkflow(id: string, workflowStage: string, actorEmail: string, filingDetails?: any): Promise<import("mongoose").Document<unknown, {}, Obligation, {}, import("mongoose").DefaultSchemaOptions> & Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    recordCorrespondence(dto: any, actorId?: string): Promise<import("mongoose").Document<unknown, {}, RegulatoryCorrespondence, {}, import("mongoose").DefaultSchemaOptions> & RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    runDailyReminderSweep(): Promise<void>;
}
