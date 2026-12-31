import { Document, Types } from 'mongoose';
export declare class RiskItem extends Document {
    entityId: Types.ObjectId;
    clientId?: Types.ObjectId;
    engagementId?: Types.ObjectId;
    sourceType: string;
    sourceId?: Types.ObjectId;
    title: string;
    likelihood: number;
    impact: number;
    rating: string;
    mitigation?: string;
    residualRisk?: string;
    dataConfidence: string;
    status: string;
    reviewedBy?: string;
}
export declare const RiskItemSchema: import("mongoose").Schema<RiskItem, import("mongoose").Model<RiskItem, any, any, any, any, any, RiskItem>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, RiskItem, Document<unknown, {}, RiskItem, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, RiskItem, Document<unknown, {}, RiskItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    title?: import("mongoose").SchemaDefinitionProperty<string, RiskItem, Document<unknown, {}, RiskItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<string, RiskItem, Document<unknown, {}, RiskItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    clientId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, RiskItem, Document<unknown, {}, RiskItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    entityId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, RiskItem, Document<unknown, {}, RiskItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    engagementId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, RiskItem, Document<unknown, {}, RiskItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    sourceType?: import("mongoose").SchemaDefinitionProperty<string, RiskItem, Document<unknown, {}, RiskItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    sourceId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, RiskItem, Document<unknown, {}, RiskItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    dataConfidence?: import("mongoose").SchemaDefinitionProperty<string, RiskItem, Document<unknown, {}, RiskItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    likelihood?: import("mongoose").SchemaDefinitionProperty<number, RiskItem, Document<unknown, {}, RiskItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    impact?: import("mongoose").SchemaDefinitionProperty<number, RiskItem, Document<unknown, {}, RiskItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    rating?: import("mongoose").SchemaDefinitionProperty<string, RiskItem, Document<unknown, {}, RiskItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    mitigation?: import("mongoose").SchemaDefinitionProperty<string | undefined, RiskItem, Document<unknown, {}, RiskItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    residualRisk?: import("mongoose").SchemaDefinitionProperty<string | undefined, RiskItem, Document<unknown, {}, RiskItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reviewedBy?: import("mongoose").SchemaDefinitionProperty<string | undefined, RiskItem, Document<unknown, {}, RiskItem, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RiskItem & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, RiskItem>;
