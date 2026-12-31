import { Document, Types } from 'mongoose';
export declare class Workstream extends Document {
    engagementId: Types.ObjectId;
    organisationId?: Types.ObjectId;
    title: string;
    jurisdiction?: string;
    phase?: string;
    accountablePartner?: string;
    scope?: string;
    dependencies?: string[];
    acceptanceCriteria?: string;
    qualitativeReview?: string;
    milestones: Array<{
        title: string;
        dueDate?: Date;
        internalDueDate?: Date;
        status: string;
        deliverableSummary?: string;
        acceptanceMet?: boolean;
    }>;
    feeModel?: string;
    budgetAmount: number;
    currency: string;
    retainerAmount?: number;
    disbursements?: number;
    accruedAmount?: number;
    amountBilled: number;
    paidAmount?: number;
    timesheetHours?: number;
    feeApprovalStatus?: string;
    variations?: Array<{
        description: string;
        amount: number;
        approvedBy?: string;
        approvedAt?: Date;
    }>;
    coordinationMeetings?: Array<{
        title: string;
        scheduledAt: Date;
        timezone?: string;
        participants?: string[];
        agenda?: string;
        decisions?: string;
        actionItems?: Array<{
            title: string;
            assignedTo?: string;
            generatedTaskId?: string;
        }>;
    }>;
    publicationState: string;
    offboardedAt?: Date;
}
export declare const WorkstreamSchema: import("mongoose").Schema<Workstream, import("mongoose").Model<Workstream, any, any, any, any, any, Workstream>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Workstream, Document<unknown, {}, Workstream, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    title?: import("mongoose").SchemaDefinitionProperty<string, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    organisationId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    offboardedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    publicationState?: import("mongoose").SchemaDefinitionProperty<string, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    jurisdiction?: import("mongoose").SchemaDefinitionProperty<string | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    engagementId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    dependencies?: import("mongoose").SchemaDefinitionProperty<string[] | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    currency?: import("mongoose").SchemaDefinitionProperty<string, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    phase?: import("mongoose").SchemaDefinitionProperty<string | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    accountablePartner?: import("mongoose").SchemaDefinitionProperty<string | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    scope?: import("mongoose").SchemaDefinitionProperty<string | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    acceptanceCriteria?: import("mongoose").SchemaDefinitionProperty<string | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    qualitativeReview?: import("mongoose").SchemaDefinitionProperty<string | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    milestones?: import("mongoose").SchemaDefinitionProperty<{
        title: string;
        dueDate?: Date;
        internalDueDate?: Date;
        status: string;
        deliverableSummary?: string;
        acceptanceMet?: boolean;
    }[], Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    feeModel?: import("mongoose").SchemaDefinitionProperty<string | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    budgetAmount?: import("mongoose").SchemaDefinitionProperty<number, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    retainerAmount?: import("mongoose").SchemaDefinitionProperty<number | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    disbursements?: import("mongoose").SchemaDefinitionProperty<number | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    accruedAmount?: import("mongoose").SchemaDefinitionProperty<number | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    amountBilled?: import("mongoose").SchemaDefinitionProperty<number, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    paidAmount?: import("mongoose").SchemaDefinitionProperty<number | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    timesheetHours?: import("mongoose").SchemaDefinitionProperty<number | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    feeApprovalStatus?: import("mongoose").SchemaDefinitionProperty<string | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    variations?: import("mongoose").SchemaDefinitionProperty<{
        description: string;
        amount: number;
        approvedBy?: string;
        approvedAt?: Date;
    }[] | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    coordinationMeetings?: import("mongoose").SchemaDefinitionProperty<{
        title: string;
        scheduledAt: Date;
        timezone?: string;
        participants?: string[];
        agenda?: string;
        decisions?: string;
        actionItems?: Array<{
            title: string;
            assignedTo?: string;
            generatedTaskId?: string;
        }>;
    }[] | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Workstream>;
