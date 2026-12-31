import { Document as MongooseDoc, Types } from 'mongoose';
export type DocumentAlterationType = 'edit' | 'delete' | 'replace_file' | 'other';
export type DocumentAlterationStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export declare class DocumentAlterationRequest extends MongooseDoc {
    documentId: Types.ObjectId;
    documentName?: string;
    documentNumber?: string;
    matterId?: Types.ObjectId;
    actionType: DocumentAlterationType;
    status: DocumentAlterationStatus;
    proposedChanges?: Record<string, any>;
    previousValues?: Record<string, any>;
    reason: string;
    requestedById?: Types.ObjectId;
    requestedByName: string;
    requestedByEmail?: string;
    requestedByRole: string;
    reviewedById?: Types.ObjectId;
    reviewedByName?: string;
    reviewedByRole?: string;
    reviewedAt?: Date;
    reviewNote?: string;
}
export declare const DocumentAlterationRequestSchema: import("mongoose").Schema<DocumentAlterationRequest, import("mongoose").Model<DocumentAlterationRequest, any, any, any, any, any, DocumentAlterationRequest>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<DocumentAlterationStatus, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    matterId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    documentNumber?: import("mongoose").SchemaDefinitionProperty<string | undefined, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    documentId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    documentName?: import("mongoose").SchemaDefinitionProperty<string | undefined, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    actionType?: import("mongoose").SchemaDefinitionProperty<DocumentAlterationType, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    proposedChanges?: import("mongoose").SchemaDefinitionProperty<Record<string, any> | undefined, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    previousValues?: import("mongoose").SchemaDefinitionProperty<Record<string, any> | undefined, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reason?: import("mongoose").SchemaDefinitionProperty<string, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    requestedById?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    requestedByName?: import("mongoose").SchemaDefinitionProperty<string, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    requestedByEmail?: import("mongoose").SchemaDefinitionProperty<string | undefined, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    requestedByRole?: import("mongoose").SchemaDefinitionProperty<string, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reviewedById?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reviewedByName?: import("mongoose").SchemaDefinitionProperty<string | undefined, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reviewedByRole?: import("mongoose").SchemaDefinitionProperty<string | undefined, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reviewedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reviewNote?: import("mongoose").SchemaDefinitionProperty<string | undefined, DocumentAlterationRequest, MongooseDoc<unknown, {}, DocumentAlterationRequest, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<DocumentAlterationRequest & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, DocumentAlterationRequest>;
