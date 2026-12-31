import { Document as MongooseDoc, Types } from 'mongoose';
export declare const DOCUMENT_CATEGORIES: readonly ["Court Processes", "Exhibits", "Judgement", "Ruling", "Agreements", "Letter", "Petition", "Affidavit", "Court Pleadings", "Deed", "Will", "Trust", "Business Documents", "General Documents", "Others"];
export type DocumentCategory = typeof DOCUMENT_CATEGORIES[number];
export declare class AppDocument extends MongooseDoc {
    documentNumber: string;
    name: string;
    originalFileName: string;
    clientId?: Types.ObjectId;
    matterId?: Types.ObjectId;
    category?: string;
    description?: string;
    currentVersion: number;
    status: string;
    confidentiality: string;
    tags: string[];
    uploadedBy: Types.ObjectId;
    workstreamId?: Types.ObjectId;
    authorOrgId?: Types.ObjectId;
    publicationState?: string;
    reviewStatus?: string;
    comments?: Array<{
        author: string;
        comment: string;
        createdAt: Date;
    }>;
    publishedAt?: Date;
    publishedBy?: string;
    clientAcknowledgedAt?: Date;
    fileUrl?: string;
    filePath?: string;
    filingdate?: Date;
}
export declare const AppDocumentSchema: import("mongoose").Schema<AppDocument, import("mongoose").Model<AppDocument, any, any, any, any, any, AppDocument>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    name?: import("mongoose").SchemaDefinitionProperty<string, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<string, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    description?: import("mongoose").SchemaDefinitionProperty<string | undefined, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    tags?: import("mongoose").SchemaDefinitionProperty<string[], AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    matterId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    clientId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    workstreamId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    category?: import("mongoose").SchemaDefinitionProperty<string | undefined, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    publicationState?: import("mongoose").SchemaDefinitionProperty<string | undefined, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    uploadedBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    comments?: import("mongoose").SchemaDefinitionProperty<{
        author: string;
        comment: string;
        createdAt: Date;
    }[] | undefined, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    documentNumber?: import("mongoose").SchemaDefinitionProperty<string, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    originalFileName?: import("mongoose").SchemaDefinitionProperty<string, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    currentVersion?: import("mongoose").SchemaDefinitionProperty<number, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    confidentiality?: import("mongoose").SchemaDefinitionProperty<string, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    authorOrgId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reviewStatus?: import("mongoose").SchemaDefinitionProperty<string | undefined, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    publishedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    publishedBy?: import("mongoose").SchemaDefinitionProperty<string | undefined, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    clientAcknowledgedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    fileUrl?: import("mongoose").SchemaDefinitionProperty<string | undefined, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    filePath?: import("mongoose").SchemaDefinitionProperty<string | undefined, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    filingdate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, AppDocument, MongooseDoc<unknown, {}, AppDocument, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<AppDocument & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, AppDocument>;
