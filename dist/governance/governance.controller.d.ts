import { Model, Types } from 'mongoose';
import { StatutoryRegister } from './schemas/statutory-register.schema';
import { CorporateEvent } from './schemas/corporate-event.schema';
import { BoardMeeting } from './schemas/board-meeting.schema';
import { ObligationsService } from '../obligations/obligations.service';
import { Task } from '../tasks/schemas/task.schema';
import { Entity } from '../entities/schemas/entity.schema';
export declare class GovernanceController {
    private registerModel;
    private eventModel;
    private meetingModel;
    private taskModel;
    private entityModel;
    private readonly obligationsService;
    constructor(registerModel: Model<StatutoryRegister>, eventModel: Model<CorporateEvent>, meetingModel: Model<BoardMeeting>, taskModel: Model<Task>, entityModel: Model<Entity>, obligationsService: ObligationsService);
    private resolveClientId;
    listRegisters(req: any, entityId?: string, clientId?: string): Promise<(import("mongoose").Document<unknown, {}, StatutoryRegister, {}, import("mongoose").DefaultSchemaOptions> & StatutoryRegister & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    addRegisterEntry(body: {
        entityId: string;
        registerType: string;
        entry: any;
    }, req: any): Promise<import("mongoose").Document<unknown, {}, StatutoryRegister, {}, import("mongoose").DefaultSchemaOptions> & StatutoryRegister & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    listEvents(req: any, entityId?: string, clientId?: string): Promise<(import("mongoose").Document<unknown, {}, CorporateEvent, {}, import("mongoose").DefaultSchemaOptions> & CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    createEvent(dto: any, req: any): Promise<import("mongoose").Document<unknown, {}, CorporateEvent, {}, import("mongoose").DefaultSchemaOptions> & CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    verifyEvent(id: string, req: any): Promise<import("mongoose").Document<unknown, {}, CorporateEvent, {}, import("mongoose").DefaultSchemaOptions> & CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    listMeetings(req: any, entityId?: string, clientId?: string): Promise<(import("mongoose").Document<unknown, {}, BoardMeeting, {}, import("mongoose").DefaultSchemaOptions> & BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    createMeeting(dto: any, req: any): Promise<import("mongoose").Document<unknown, {}, BoardMeeting, {}, import("mongoose").DefaultSchemaOptions> & BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    updateMeeting(id: string, dto: any, req: any): Promise<(import("mongoose").Document<unknown, {}, BoardMeeting, {}, import("mongoose").DefaultSchemaOptions> & BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    convertResolutionToTask(id: string, resIndex: string, req: any): Promise<{
        meeting: import("mongoose").Document<unknown, {}, BoardMeeting, {}, import("mongoose").DefaultSchemaOptions> & BoardMeeting & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
        task: import("mongoose").Document<unknown, {}, Task, {}, import("mongoose").DefaultSchemaOptions> & Task & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
    }>;
}
