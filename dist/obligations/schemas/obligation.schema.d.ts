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
    legalDeadline: Date;
    internalDeadline?: Date;
    originalDeadline?: Date;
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
