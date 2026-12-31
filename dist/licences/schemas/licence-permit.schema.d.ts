import { Document, Types } from 'mongoose';
export declare class LicencePermit extends Document {
    entityId: Types.ObjectId;
    clientId?: Types.ObjectId;
    instrumentType: string;
    title: string;
    referenceNumber?: string;
    issuingAuthority?: string;
    participatingInterests: Array<{
        party: string;
        percentage: number;
    }>;
    grantDate?: Date;
    expiryDate: Date;
    renewalApplicationDeadline?: Date;
    internalPrepDate?: Date;
    fees?: string;
    status: string;
}
export declare const LicencePermitSchema: import("mongoose").Schema<LicencePermit, import("mongoose").Model<LicencePermit, any, any, any, any, any, LicencePermit>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, LicencePermit, Document<unknown, {}, LicencePermit, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<LicencePermit & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, LicencePermit, Document<unknown, {}, LicencePermit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    title?: import("mongoose").SchemaDefinitionProperty<string, LicencePermit, Document<unknown, {}, LicencePermit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<string, LicencePermit, Document<unknown, {}, LicencePermit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    clientId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, LicencePermit, Document<unknown, {}, LicencePermit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    entityId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, LicencePermit, Document<unknown, {}, LicencePermit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    instrumentType?: import("mongoose").SchemaDefinitionProperty<string, LicencePermit, Document<unknown, {}, LicencePermit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    referenceNumber?: import("mongoose").SchemaDefinitionProperty<string | undefined, LicencePermit, Document<unknown, {}, LicencePermit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    issuingAuthority?: import("mongoose").SchemaDefinitionProperty<string | undefined, LicencePermit, Document<unknown, {}, LicencePermit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    participatingInterests?: import("mongoose").SchemaDefinitionProperty<{
        party: string;
        percentage: number;
    }[], LicencePermit, Document<unknown, {}, LicencePermit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    grantDate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, LicencePermit, Document<unknown, {}, LicencePermit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    expiryDate?: import("mongoose").SchemaDefinitionProperty<Date, LicencePermit, Document<unknown, {}, LicencePermit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    renewalApplicationDeadline?: import("mongoose").SchemaDefinitionProperty<Date | undefined, LicencePermit, Document<unknown, {}, LicencePermit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    internalPrepDate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, LicencePermit, Document<unknown, {}, LicencePermit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    fees?: import("mongoose").SchemaDefinitionProperty<string | undefined, LicencePermit, Document<unknown, {}, LicencePermit, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<LicencePermit & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, LicencePermit>;
