import { Document, Types } from 'mongoose';
export declare class RegulatoryUpdate extends Document {
    title: string;
    jurisdiction: string;
    authority?: string;
    effectiveDate?: Date;
    summary: string;
    impactedEntityIds: Types.ObjectId[];
    verificationStatus: string;
    verifiedBy?: string;
    verifiedAt?: Date;
    activatedRuleId?: Types.ObjectId;
}
export declare const RegulatoryUpdateSchema: import("mongoose").Schema<RegulatoryUpdate, import("mongoose").Model<RegulatoryUpdate, any, any, any, any, any, RegulatoryUpdate>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, RegulatoryUpdate, Document<unknown, {}, RegulatoryUpdate, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryUpdate & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, RegulatoryUpdate, Document<unknown, {}, RegulatoryUpdate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryUpdate & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    title?: import("mongoose").SchemaDefinitionProperty<string, RegulatoryUpdate, Document<unknown, {}, RegulatoryUpdate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryUpdate & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    summary?: import("mongoose").SchemaDefinitionProperty<string, RegulatoryUpdate, Document<unknown, {}, RegulatoryUpdate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryUpdate & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    jurisdiction?: import("mongoose").SchemaDefinitionProperty<string, RegulatoryUpdate, Document<unknown, {}, RegulatoryUpdate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryUpdate & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    effectiveDate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, RegulatoryUpdate, Document<unknown, {}, RegulatoryUpdate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryUpdate & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    verifiedBy?: import("mongoose").SchemaDefinitionProperty<string | undefined, RegulatoryUpdate, Document<unknown, {}, RegulatoryUpdate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryUpdate & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    verifiedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, RegulatoryUpdate, Document<unknown, {}, RegulatoryUpdate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryUpdate & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    authority?: import("mongoose").SchemaDefinitionProperty<string | undefined, RegulatoryUpdate, Document<unknown, {}, RegulatoryUpdate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryUpdate & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    impactedEntityIds?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId[], RegulatoryUpdate, Document<unknown, {}, RegulatoryUpdate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryUpdate & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    verificationStatus?: import("mongoose").SchemaDefinitionProperty<string, RegulatoryUpdate, Document<unknown, {}, RegulatoryUpdate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryUpdate & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    activatedRuleId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, RegulatoryUpdate, Document<unknown, {}, RegulatoryUpdate, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryUpdate & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, RegulatoryUpdate>;
