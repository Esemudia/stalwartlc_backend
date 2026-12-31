import { Model, Types } from 'mongoose';
import { Message } from './schemas/message.schema';
import { User } from '../users/schemas/user.schema';
import { Matter } from '../matters/schemas/matter.schema';
import { Client } from '../clients/schemas/client.schema';
import { AuditLog } from '../audit/schemas/auditlog.schema';
import { Event } from '../events/schemas/event.schema';
import { ChatGateway } from './chat.gateway';
import { EmailService } from './email.service';
import * as dns from 'dns';
export declare class CommunicationsController {
    private readonly model;
    private readonly userModel;
    private readonly matterModel;
    private readonly clientModel;
    private readonly auditLogModel;
    private readonly eventModel;
    private readonly chatGateway;
    private readonly emailService;
    constructor(model: Model<Message>, userModel: Model<User>, matterModel: Model<Matter>, clientModel: Model<Client>, auditLogModel: Model<AuditLog>, eventModel: Model<Event>, chatGateway: ChatGateway, emailService: EmailService);
    private isAdminRole;
    getEmailStatus(): {
        configured: boolean;
        provider: "smtp";
        host: string;
        port: number;
        from: string;
        hint?: undefined;
    } | {
        configured: boolean;
        provider: "resend";
        from: string;
        host?: undefined;
        port?: undefined;
        hint?: undefined;
    } | {
        configured: boolean;
        provider: "none";
        from: string;
        hint: string;
        host?: undefined;
        port?: undefined;
    };
    getServerConfig(): Promise<{
        domain: string;
        status: string;
        mxRecords: {
            host: string;
            priority: number;
            ip: string;
            status: string;
            ttl: number;
            type: string;
        }[];
        protocols: {
            smtp: {
                host: string;
                port: number;
                security: string;
                authentication: string;
                status: string;
            };
            imap: {
                host: string;
                port: number;
                security: string;
                authentication: string;
                status: string;
            };
        };
        dnsSecurity: {
            spf: {
                record: string;
                status: string;
            };
            dkim: {
                selector: string;
                algorithm: string;
                status: string;
            };
            dmarc: {
                record: string;
                status: string;
            };
        };
        lastAudit: string;
    }>;
    verifyMxRecords(body: {
        domain?: string;
    }): Promise<{
        domain: string;
        status: string;
        count: number;
        records: dns.MxRecord[];
        source: string;
        timestamp: string;
        notice?: undefined;
    } | {
        domain: string;
        status: string;
        count: number;
        records: {
            exchange: string;
            priority: number;
        }[];
        notice: string;
        timestamp: string;
        source?: undefined;
    }>;
    getChatChannels(): Promise<{
        id: string;
        name: string;
        label: string;
        description: string;
        type: string;
        icon: string;
        membersCount: number;
    }[]>;
    getChatMessages(roomId?: string): Promise<any[]>;
    getChatMessagesByPath(roomId: string): Promise<any[]>;
    sendChatMessage(body: any): Promise<{
        _id: string;
        id: string;
        channel: string;
        threadId: any;
        body: string | undefined;
        senderName: string | undefined;
        senderRole: string | undefined;
        senderAvatar: string | undefined;
        senderId: string | undefined;
        attachments: any[];
        matterId: string | undefined;
        matterTitle: string | undefined;
        createdAt: any;
        sentAt: Date;
    } | {
        error: string;
    }>;
    sendClientUpdate(body: any, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<{
        message: string;
        totalClients: number;
        messagesSaved: number;
        emailsSent: number;
        emailsFailed: number;
        calendarEventsCreated: number;
        smtpConfigured: boolean;
        emailProvider: "smtp" | "resend" | "none";
        emailConfigHint: any;
        results: any[];
    }>;
    sendEmail(body: any, headerRole?: string, headerName?: string, headerEmail?: string): Promise<import("mongoose").Document<unknown, {}, Message, {}, import("mongoose").DefaultSchemaOptions> & Message & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    submitClientInstruction(body: any): Promise<{
        message: string;
        instruction: import("mongoose").Document<unknown, {}, Message, {}, import("mongoose").DefaultSchemaOptions> & Message & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
    }>;
    listClientInstructions(matterId?: string, clientId?: string, requestStatus?: string): Promise<(import("mongoose").Document<unknown, {}, Message, {}, import("mongoose").DefaultSchemaOptions> & Message & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    updateClientInstructionStatus(id: string, body: {
        requestStatus?: string;
        adminResponse?: string;
        respondedBy?: string;
    }, headerRole?: string, headerName?: string): Promise<import("mongoose").Document<unknown, {}, Message, {}, import("mongoose").DefaultSchemaOptions> & Message & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    receiveEmail(body: any): Promise<import("mongoose").Document<unknown, {}, Message, {}, import("mongoose").DefaultSchemaOptions> & Message & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    create(createDto: any): Promise<import("mongoose").Document<unknown, {}, Message, {}, import("mongoose").DefaultSchemaOptions> & Message & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(query: any, req?: any): Promise<(import("mongoose").Document<unknown, {}, Message, {}, import("mongoose").DefaultSchemaOptions> & Message & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    toggleStar(id: string): Promise<(import("mongoose").Document<unknown, {}, Message, {}, import("mongoose").DefaultSchemaOptions> & Message & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    markAsRead(id: string): Promise<(import("mongoose").Document<unknown, {}, Message, {}, import("mongoose").DefaultSchemaOptions> & Message & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    findOne(id: string): Promise<(import("mongoose").Document<unknown, {}, Message, {}, import("mongoose").DefaultSchemaOptions> & Message & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    update(id: string, updateDto: any): Promise<(import("mongoose").Document<unknown, {}, Message, {}, import("mongoose").DefaultSchemaOptions> & Message & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    remove(id: string): Promise<(import("mongoose").Document<unknown, {}, Message, {}, import("mongoose").DefaultSchemaOptions> & Message & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
}
