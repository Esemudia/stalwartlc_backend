import { Document, Types } from 'mongoose';
export declare class StatutoryRegister extends Document {
    entityId: Types.ObjectId;
    clientId?: Types.ObjectId;
    registerType: string;
    entries: Array<{
        _id?: Types.ObjectId;
        name: string;
        roleOrCapacity?: string;
        holdingOrShare?: string;
        effectiveDate?: Date;
        endDate?: Date;
        status: string;
        supportingDocIds?: string[];
        notes?: string;
    }>;
    amendmentHistory: Array<{
        amendedAt: Date;
        amendedBy: string;
        summary: string;
    }>;
}
export declare const StatutoryRegisterSchema: import("mongoose").Schema<StatutoryRegister, import("mongoose").Model<StatutoryRegister, any, any, any, any, any, StatutoryRegister>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, StatutoryRegister, Document<unknown, {}, StatutoryRegister, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<StatutoryRegister & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    entries?: import("mongoose").SchemaDefinitionProperty<{
        _id?: Types.ObjectId;
        name: string;
        roleOrCapacity?: string;
        holdingOrShare?: string;
        effectiveDate?: Date;
        endDate?: Date;
        status: string;
        supportingDocIds?: string[];
        notes?: string;
    }[], StatutoryRegister, Document<unknown, {}, StatutoryRegister, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StatutoryRegister & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, StatutoryRegister, Document<unknown, {}, StatutoryRegister, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StatutoryRegister & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    clientId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, StatutoryRegister, Document<unknown, {}, StatutoryRegister, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StatutoryRegister & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    entityId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, StatutoryRegister, Document<unknown, {}, StatutoryRegister, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StatutoryRegister & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    registerType?: import("mongoose").SchemaDefinitionProperty<string, StatutoryRegister, Document<unknown, {}, StatutoryRegister, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StatutoryRegister & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    amendmentHistory?: import("mongoose").SchemaDefinitionProperty<{
        amendedAt: Date;
        amendedBy: string;
        summary: string;
    }[], StatutoryRegister, Document<unknown, {}, StatutoryRegister, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<StatutoryRegister & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, StatutoryRegister>;
