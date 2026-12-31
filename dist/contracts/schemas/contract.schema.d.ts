import { Document, Types } from 'mongoose';
export declare class Contract extends Document {
    entityId: Types.ObjectId;
    clientId?: Types.ObjectId;
    engagementId?: Types.ObjectId;
    title: string;
    counterparty: string;
    effectiveDate?: Date;
    expiryDate?: Date;
    renewalNoticeDate?: Date;
    governingLaw?: string;
    contractValue?: string;
    status: string;
    transactionPhase?: string;
    clauses: Array<{
        clauseRef: string;
        obligationSummary: string;
        dueDate?: Date;
        ownerId?: string;
        status: string;
    }>;
    defaults: Array<{
        noticeDate: Date;
        curePeriodDays: number;
        cureDeadline: Date;
        description: string;
        status: string;
    }>;
    issuesAndDecisions: Array<{
        title: string;
        issueType?: string;
        decision?: string;
        decidedBy?: string;
        decidedAt?: Date;
        status: string;
    }>;
}
export declare const ContractSchema: import("mongoose").Schema<Contract, import("mongoose").Model<Contract, any, any, any, any, any, Contract>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Contract, Document<unknown, {}, Contract, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    title?: import("mongoose").SchemaDefinitionProperty<string, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<string, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    defaults?: import("mongoose").SchemaDefinitionProperty<{
        noticeDate: Date;
        curePeriodDays: number;
        cureDeadline: Date;
        description: string;
        status: string;
    }[], Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    clientId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    entityId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    counterparty?: import("mongoose").SchemaDefinitionProperty<string, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    engagementId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    effectiveDate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    expiryDate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    renewalNoticeDate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    governingLaw?: import("mongoose").SchemaDefinitionProperty<string | undefined, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    contractValue?: import("mongoose").SchemaDefinitionProperty<string | undefined, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    transactionPhase?: import("mongoose").SchemaDefinitionProperty<string | undefined, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    clauses?: import("mongoose").SchemaDefinitionProperty<{
        clauseRef: string;
        obligationSummary: string;
        dueDate?: Date;
        ownerId?: string;
        status: string;
    }[], Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    issuesAndDecisions?: import("mongoose").SchemaDefinitionProperty<{
        title: string;
        issueType?: string;
        decision?: string;
        decidedBy?: string;
        decidedAt?: Date;
        status: string;
    }[], Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Contract>;
