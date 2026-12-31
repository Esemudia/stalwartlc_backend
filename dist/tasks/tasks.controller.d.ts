import { Model, Types } from 'mongoose';
import { Task } from './schemas/task.schema';
import { User } from '../users/schemas/user.schema';
import { Matter } from '../matters/schemas/matter.schema';
import { Message } from '../communications/schemas/message.schema';
import { EmailService } from '../communications/email.service';
export declare class TasksController {
    private readonly model;
    private readonly userModel;
    private readonly matterModel;
    private readonly messageModel;
    private readonly emailService;
    constructor(model: Model<Task>, userModel: Model<User>, matterModel: Model<Matter>, messageModel: Model<Message>, emailService: EmailService);
    private notifyAssignedCounsel;
    create(createDto: any, headerRole?: string, headerName?: string, headerEmail?: string, headerId?: string): Promise<import("mongoose").Document<unknown, {}, Task, {}, import("mongoose").DefaultSchemaOptions> & Task & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(req: any): Promise<(import("mongoose").Document<unknown, {}, Task, {}, import("mongoose").DefaultSchemaOptions> & Task & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getCounselNotifications(headerId?: string, headerEmail?: string): Promise<{
        notifications: (import("mongoose").Document<unknown, {}, Message, {}, import("mongoose").DefaultSchemaOptions> & Message & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        })[];
        unreadCount: number;
    }>;
    markAllNotificationsRead(headerId?: string, headerEmail?: string): Promise<{
        modifiedCount: number;
    }>;
    markNotificationRead(notifId: string): Promise<(import("mongoose").Document<unknown, {}, Message, {}, import("mongoose").DefaultSchemaOptions> & Message & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    findPendingApprovals(): Promise<(import("mongoose").Document<unknown, {}, Task, {}, import("mongoose").DefaultSchemaOptions> & Task & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string): Promise<(import("mongoose").Document<unknown, {}, Task, {}, import("mongoose").DefaultSchemaOptions> & Task & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    approveTask(id: string, body: any, userRole?: string, userName?: string): Promise<(import("mongoose").Document<unknown, {}, Task, {}, import("mongoose").DefaultSchemaOptions> & Task & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    rejectTask(id: string, body: any, userRole?: string): Promise<(import("mongoose").Document<unknown, {}, Task, {}, import("mongoose").DefaultSchemaOptions> & Task & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    update(id: string, updateDto: any, headerRole?: string, headerName?: string, headerEmail?: string, headerId?: string): Promise<(import("mongoose").Document<unknown, {}, Task, {}, import("mongoose").DefaultSchemaOptions> & Task & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    remove(id: string, userRole?: string): Promise<(import("mongoose").Document<unknown, {}, Task, {}, import("mongoose").DefaultSchemaOptions> & Task & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
}
