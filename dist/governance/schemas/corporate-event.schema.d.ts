import { Document, Types } from 'mongoose';
export declare class CorporateEvent extends Document {
    entityId: Types.ObjectId;
    clientId?: Types.ObjectId;
    eventType: string;
    title: string;
    effectiveDate: Date;
    description?: string;
    verified: boolean;
    verifiedBy?: Types.ObjectId;
    verifiedAt?: Date;
    generatedObligationIds: Types.ObjectId[];
    generatedTaskIds: Types.ObjectId[];
    generatedApprovalId?: Types.ObjectId;
}
export declare const CorporateEventSchema: import("mongoose").Schema<CorporateEvent, import("mongoose").Model<CorporateEvent, any, any, any, any, any, CorporateEvent>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, CorporateEvent, Document<unknown, {}, CorporateEvent, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<CorporateEvent & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CorporateEvent, Document<unknown, {}, CorporateEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    title?: import("mongoose").SchemaDefinitionProperty<string, CorporateEvent, Document<unknown, {}, CorporateEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    description?: import("mongoose").SchemaDefinitionProperty<string | undefined, CorporateEvent, Document<unknown, {}, CorporateEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    clientId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, CorporateEvent, Document<unknown, {}, CorporateEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    entityId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, CorporateEvent, Document<unknown, {}, CorporateEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    verified?: import("mongoose").SchemaDefinitionProperty<boolean, CorporateEvent, Document<unknown, {}, CorporateEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    effectiveDate?: import("mongoose").SchemaDefinitionProperty<Date, CorporateEvent, Document<unknown, {}, CorporateEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    eventType?: import("mongoose").SchemaDefinitionProperty<string, CorporateEvent, Document<unknown, {}, CorporateEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    verifiedBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, CorporateEvent, Document<unknown, {}, CorporateEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    verifiedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, CorporateEvent, Document<unknown, {}, CorporateEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    generatedObligationIds?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId[], CorporateEvent, Document<unknown, {}, CorporateEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    generatedTaskIds?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId[], CorporateEvent, Document<unknown, {}, CorporateEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    generatedApprovalId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, CorporateEvent, Document<unknown, {}, CorporateEvent, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<CorporateEvent & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, CorporateEvent>;
