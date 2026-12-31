import { Document, Types } from 'mongoose';
export declare class Obligation extends Document {
    entityId: Types.ObjectId;
    clientId?: Types.ObjectId;
    engagementId?: Types.ObjectId;
    sourceType: string;
    sourceId?: Types.ObjectId;
    regulatorId?: Types.ObjectId;
    ruleId?: Types.ObjectId;
    title: string;
    description?: string;
    clause?: string;
    trigger?: string;
    frequency?: string;
    effectivePeriod?: string;
    dependencies?: string[];
    defaultConsequences?: string;
    riskRating?: string;
    lastVerification?: Date;
    ruleVersion?: number;
    legalDeadline: Date;
    internalDeadline?: Date;
    originalDeadline?: Date;
    workflowStage?: string;
    filingDetails?: {
        submissionDate?: Date;
        filingReference?: string;
        filingReceiptUrl?: string;
        acknowledgementDate?: Date;
        regulatorResponse?: string;
        approvalOrRejection?: string;
        feesPaid?: string;
    };
    escalationHistory?: Array<{
        escalatedAt: Date;
        escalatedTo: string;
        reason: string;
        daysOverdue: number;
    }>;
    extensionHistory: Array<{
        previousDeadline: Date;
        newDeadline: Date;
        reason: string;
        approvedBy: string;
        extendedAt: Date;
    }>;
    ownerId?: Types.ObjectId;
    supervisorId?: Types.ObjectId;
    status: string;
    evidenceDocIds: string[];
    closureNotes?: string;
    completedAt?: Date;
    lastReminderDays?: number;
    dataConfidence?: string;
}
export declare const ObligationSchema: import("mongoose").Schema<Obligation, import("mongoose").Model<Obligation, any, any, any, any, any, Obligation>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Obligation, Document<unknown, {}, Obligation, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    title?: import("mongoose").SchemaDefinitionProperty<string, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<string, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    description?: import("mongoose").SchemaDefinitionProperty<string | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    clientId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    entityId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    engagementId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    sourceType?: import("mongoose").SchemaDefinitionProperty<string, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    sourceId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    regulatorId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    ruleId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    clause?: import("mongoose").SchemaDefinitionProperty<string | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    trigger?: import("mongoose").SchemaDefinitionProperty<string | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    frequency?: import("mongoose").SchemaDefinitionProperty<string | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    effectivePeriod?: import("mongoose").SchemaDefinitionProperty<string | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    dependencies?: import("mongoose").SchemaDefinitionProperty<string[] | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    defaultConsequences?: import("mongoose").SchemaDefinitionProperty<string | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    riskRating?: import("mongoose").SchemaDefinitionProperty<string | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lastVerification?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    ruleVersion?: import("mongoose").SchemaDefinitionProperty<number | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    legalDeadline?: import("mongoose").SchemaDefinitionProperty<Date, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    internalDeadline?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    originalDeadline?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    workflowStage?: import("mongoose").SchemaDefinitionProperty<string | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    filingDetails?: import("mongoose").SchemaDefinitionProperty<{
        submissionDate?: Date;
        filingReference?: string;
        filingReceiptUrl?: string;
        acknowledgementDate?: Date;
        regulatorResponse?: string;
        approvalOrRejection?: string;
        feesPaid?: string;
    } | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    escalationHistory?: import("mongoose").SchemaDefinitionProperty<{
        escalatedAt: Date;
        escalatedTo: string;
        reason: string;
        daysOverdue: number;
    }[] | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    extensionHistory?: import("mongoose").SchemaDefinitionProperty<{
        previousDeadline: Date;
        newDeadline: Date;
        reason: string;
        approvedBy: string;
        extendedAt: Date;
    }[], Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    ownerId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    supervisorId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    evidenceDocIds?: import("mongoose").SchemaDefinitionProperty<string[], Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    closureNotes?: import("mongoose").SchemaDefinitionProperty<string | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    completedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lastReminderDays?: import("mongoose").SchemaDefinitionProperty<number | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    dataConfidence?: import("mongoose").SchemaDefinitionProperty<string | undefined, Obligation, Document<unknown, {}, Obligation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Obligation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Obligation>;
