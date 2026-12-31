import { Document, Types } from 'mongoose';
export declare class Entity extends Document {
    clientId: Types.ObjectId;
    name: string;
    rcNumber?: string;
    entityType?: string;
    incorporationDate?: Date;
    fye?: string;
    shareCapital?: string;
    registeredOffice?: string;
    parentEntityId?: Types.ObjectId;
    constitutionDocUrl?: string;
    auditorName?: string;
    taxIds?: {
        tin?: string;
        vat?: string;
        cacStatus?: string;
    };
    governanceRules?: {
        boardQuorum?: number;
        committeeQuorum?: number;
        noticePeriodDays?: number;
        approvalAuthorityNotes?: string;
    };
    isPrimary?: boolean;
    status: string;
    createdBy?: Types.ObjectId;
}
export declare const EntitySchema: import("mongoose").Schema<Entity, import("mongoose").Model<Entity, any, any, any, any, any, Entity>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Entity, Document<unknown, {}, Entity, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    name?: import("mongoose").SchemaDefinitionProperty<string, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<string, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    clientId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    entityType?: import("mongoose").SchemaDefinitionProperty<string | undefined, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    rcNumber?: import("mongoose").SchemaDefinitionProperty<string | undefined, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    incorporationDate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    fye?: import("mongoose").SchemaDefinitionProperty<string | undefined, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    shareCapital?: import("mongoose").SchemaDefinitionProperty<string | undefined, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    registeredOffice?: import("mongoose").SchemaDefinitionProperty<string | undefined, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    parentEntityId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    constitutionDocUrl?: import("mongoose").SchemaDefinitionProperty<string | undefined, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    auditorName?: import("mongoose").SchemaDefinitionProperty<string | undefined, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    taxIds?: import("mongoose").SchemaDefinitionProperty<{
        tin?: string;
        vat?: string;
        cacStatus?: string;
    } | undefined, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    governanceRules?: import("mongoose").SchemaDefinitionProperty<{
        boardQuorum?: number;
        committeeQuorum?: number;
        noticePeriodDays?: number;
        approvalAuthorityNotes?: string;
    } | undefined, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isPrimary?: import("mongoose").SchemaDefinitionProperty<boolean | undefined, Entity, Document<unknown, {}, Entity, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Entity & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Entity>;
