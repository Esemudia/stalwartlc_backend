import { Model, Types } from 'mongoose';
import { AppDocument } from './schemas/document.schema';
import { DocumentAlterationRequest } from './schemas/document-alteration-request.schema';
import { Matter } from '../matters/schemas/matter.schema';
import { User } from '../users/schemas/user.schema';
import { AuditLog } from '../audit/schemas/auditlog.schema';
import { Response } from 'express';
export declare class DocumentsController {
    private documentModel;
    private alterationRequestModel;
    private matterModel;
    private userModel;
    private auditLogModel;
    constructor(documentModel: Model<AppDocument>, alterationRequestModel: Model<DocumentAlterationRequest>, matterModel: Model<Matter>, userModel: Model<User>, auditLogModel: Model<AuditLog>);
    private isAdminRole;
    private normalizeCategory;
    private parseFilingDate;
    private writeAuditLog;
    private resolveLawyerUserIds;
    private resolveLawyerAssignedMatters;
    private createAlterationRequestInternal;
    uploadFile(file: any, body: any, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<import("mongoose").Document<unknown, {}, AppDocument, {}, import("mongoose").DefaultSchemaOptions> & AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    serveFile(filename: string, req: any, res: Response): Promise<void>;
    listAlterationRequests(status?: string, documentId?: string, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<(import("mongoose").Document<unknown, {}, DocumentAlterationRequest, {}, import("mongoose").DefaultSchemaOptions> & DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    getPendingAlterationCount(headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<{
        count: number;
    }>;
    approveAlterationRequest(requestId: string, body: any, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<{
        message: string;
        request: import("mongoose").Document<unknown, {}, DocumentAlterationRequest, {}, import("mongoose").DefaultSchemaOptions> & DocumentAlterationRequest & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
        document: AppDocument | null;
    }>;
    rejectAlterationRequest(requestId: string, body: any, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<{
        message: string;
        request: import("mongoose").Document<unknown, {}, DocumentAlterationRequest, {}, import("mongoose").DefaultSchemaOptions> & DocumentAlterationRequest & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
    }>;
    cancelAlterationRequest(requestId: string, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<{
        message: string;
        request: import("mongoose").Document<unknown, {}, DocumentAlterationRequest, {}, import("mongoose").DefaultSchemaOptions> & DocumentAlterationRequest & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
    }>;
    createAlterationRequest(id: string, file: any, body: any, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<{
        pendingApproval: boolean;
        message: string;
        request: import("mongoose").Document<unknown, {}, DocumentAlterationRequest, {}, import("mongoose").DefaultSchemaOptions> & DocumentAlterationRequest & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
    }>;
    create(createDto: any, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<import("mongoose").Document<unknown, {}, AppDocument, {}, import("mongoose").DefaultSchemaOptions> & AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(req: any, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<(import("mongoose").Document<unknown, {}, AppDocument, {}, import("mongoose").DefaultSchemaOptions> & AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    findOne(id: string, req: any, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<import("mongoose").Document<unknown, {}, AppDocument, {}, import("mongoose").DefaultSchemaOptions> & AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    reviewDocument(id: string, body: {
        reviewStatus: string;
        comment?: string;
    }, req: any): Promise<import("mongoose").Document<unknown, {}, AppDocument, {}, import("mongoose").DefaultSchemaOptions> & AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    addComment(id: string, body: {
        comment: string;
    }, req: any): Promise<import("mongoose").Document<unknown, {}, AppDocument, {}, import("mongoose").DefaultSchemaOptions> & AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    publishDocument(id: string, req: any): Promise<(import("mongoose").Document<unknown, {}, AppDocument, {}, import("mongoose").DefaultSchemaOptions> & AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    acknowledgeDocument(id: string): Promise<(import("mongoose").Document<unknown, {}, AppDocument, {}, import("mongoose").DefaultSchemaOptions> & AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    bulkUpdateCategory(body: {
        documentIds: string[];
        category: string;
        reason?: string;
        userRole?: string;
    }, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<{
        message: string;
        modifiedCount: number;
        category: "Court Processes" | "Exhibits" | "Judgement" | "Ruling" | "Agreements" | "Letter" | "Petition" | "Affidavit" | "Court Pleadings" | "Deed" | "Will" | "Trust" | "Business Documents" | "General Documents" | "Others";
    }>;
    updateCategory(id: string, body: {
        category: string;
        reason?: string;
        userRole?: string;
    }, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<{
        pendingApproval: boolean;
        message: string;
        request: import("mongoose").Document<unknown, {}, DocumentAlterationRequest, {}, import("mongoose").DefaultSchemaOptions> & DocumentAlterationRequest & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
    } | {
        message: string;
        document: import("mongoose").Document<unknown, {}, AppDocument, {}, import("mongoose").DefaultSchemaOptions> & AppDocument & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
        requiresApproval: boolean;
    }>;
    update(id: string, updateDto: any, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<{
        pendingApproval: boolean;
        message: string;
        request: import("mongoose").Document<unknown, {}, DocumentAlterationRequest, {}, import("mongoose").DefaultSchemaOptions> & DocumentAlterationRequest & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
    }>;
    remove(id: string, body: any, headerRole?: string, headerId?: string, headerEmail?: string, headerName?: string): Promise<{
        pendingApproval: boolean;
        message: string;
        request: import("mongoose").Document<unknown, {}, DocumentAlterationRequest, {}, import("mongoose").DefaultSchemaOptions> & DocumentAlterationRequest & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
    }>;
}
