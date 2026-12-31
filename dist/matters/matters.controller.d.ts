import { Model, Types } from 'mongoose';
import { Matter } from './schemas/matter.schema';
import { User } from '../users/schemas/user.schema';
import { Client } from '../clients/schemas/client.schema';
import { AppDocument } from '../documents/schemas/document.schema';
import { Invoice } from '../invoices/schemas/invoice.schema';
import { Event } from '../events/schemas/event.schema';
import { Message } from '../communications/schemas/message.schema';
import { AuditLog } from '../audit/schemas/auditlog.schema';
export declare class MattersController {
    private matterModel;
    private userModel;
    private clientModel;
    private documentModel;
    private invoiceModel;
    private eventModel;
    private messageModel;
    private auditLogModel;
    constructor(matterModel: Model<Matter>, userModel: Model<User>, clientModel: Model<Client>, documentModel: Model<AppDocument>, invoiceModel: Model<Invoice>, eventModel: Model<Event>, messageModel: Model<Message>, auditLogModel: Model<AuditLog>);
    private isAdminRole;
    private isSuperAdminRole;
    private resolveLawyerUserIds;
    create(createMatterDto: any, req: any, headerRole?: string): Promise<import("mongoose").Document<unknown, {}, Matter, {}, import("mongoose").DefaultSchemaOptions> & Matter & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(req: any, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<(import("mongoose").Document<unknown, {}, Matter, {}, import("mongoose").DefaultSchemaOptions> & Matter & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string, req: any, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<import("mongoose").Document<unknown, {}, Matter, {}, import("mongoose").DefaultSchemaOptions> & Matter & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    reassignClient(id: string, body: {
        clientId: string;
        transferLinkedRecords?: boolean;
        reason?: string;
        userRole?: string;
    }, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<{
        message: string;
        matter: import("mongoose").Document<unknown, {}, Matter, {}, import("mongoose").DefaultSchemaOptions> & Matter & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
        previousClientId: string;
        newClientId: string;
        newClientName: string;
        transferred: {
            documents: number;
            invoices: number;
            events: number;
            messages: number;
        };
    }>;
    update(id: string, updateMatterDto: any): Promise<(import("mongoose").Document<unknown, {}, Matter, {}, import("mongoose").DefaultSchemaOptions> & Matter & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    assignLawyers(id: string, assignDto: {
        lawyerIds: string[];
    }, headerRole?: string): Promise<(import("mongoose").Document<unknown, {}, Matter, {}, import("mongoose").DefaultSchemaOptions> & Matter & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    closeMatter(id: string, headerRole?: string): Promise<(import("mongoose").Document<unknown, {}, Matter, {}, import("mongoose").DefaultSchemaOptions> & Matter & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    deleteMatter(id: string, body?: {
        reason?: string;
        userRole?: string;
    }, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<{
        message: string;
        deletedId: string;
    }>;
}
