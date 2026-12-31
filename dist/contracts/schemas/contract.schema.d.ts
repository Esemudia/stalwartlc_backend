import { Document, Types } from 'mongoose';
export declare class Contract extends Document {
    entityId: Types.ObjectId;
    clientId?: Types.ObjectId;
    engagementId?: Types.ObjectId;
    title: string;
    contractReference?: string;
    category?: string;
    counterparty: string;
    effectiveDate?: Date;
    expiryDate?: Date;
    renewalNoticeDate?: Date;
    terminationNoticeDate?: Date;
    term?: string;
    governingLaw?: string;
    disputeMechanism?: string;
    contractValue?: string;
    currency?: string;
    executedDocUrl?: string;
    amendments?: Array<{
        amendmentRef: string;
        date: Date;
        summary: string;
    }>;
    status: string;
    transactionPhase?: string;
    clauses: Array<{
        clauseRef: string;
        obligationSummary: string;
        responsibleParty?: string;
        dueDate?: Date;
        ownerId?: string;
        status: string;
    }>;
    defaults: Array<{
        noticeDate: Date;
        curePeriodDays: number;
        cureDeadline: Date;
        description: string;
        waiverOrVariation?: string;
        claimStatus?: string;
        status: string;
    }>;
    transactionChecklist?: Array<{
        title: string;
        phase: string;
        dependency?: string;
        owner?: string;
        status: string;
    }>;
    issuesAndDecisions: Array<{
        title: string;
        issueType?: string;
        options?: string;
        proposalVsDecision?: string;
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
        waiverOrVariation?: string;
        claimStatus?: string;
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
    category?: import("mongoose").SchemaDefinitionProperty<string | undefined, Contract, Document<unknown, {}, Contract, {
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
    contractReference?: import("mongoose").SchemaDefinitionProperty<string | undefined, Contract, Document<unknown, {}, Contract, {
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
    terminationNoticeDate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    term?: import("mongoose").SchemaDefinitionProperty<string | undefined, Contract, Document<unknown, {}, Contract, {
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
    disputeMechanism?: import("mongoose").SchemaDefinitionProperty<string | undefined, Contract, Document<unknown, {}, Contract, {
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
    currency?: import("mongoose").SchemaDefinitionProperty<string | undefined, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    executedDocUrl?: import("mongoose").SchemaDefinitionProperty<string | undefined, Contract, Document<unknown, {}, Contract, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Contract & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    amendments?: import("mongoose").SchemaDefinitionProperty<{
        amendmentRef: string;
        date: Date;
        summary: string;
    }[] | undefined, Contract, Document<unknown, {}, Contract, {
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
        responsibleParty?: string;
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
    transactionChecklist?: import("mongoose").SchemaDefinitionProperty<{
        title: string;
        phase: string;
        dependency?: string;
        owner?: string;
        status: string;
    }[] | undefined, Contract, Document<unknown, {}, Contract, {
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
        options?: string;
        proposalVsDecision?: string;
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
