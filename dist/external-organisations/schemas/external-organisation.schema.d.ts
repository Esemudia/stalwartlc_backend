import { Document, Types } from 'mongoose';
export declare class ExternalOrganisation extends Document {
    name: string;
    registrationNumber?: string;
    jurisdiction?: string;
    isCrossBorder?: boolean;
    contactEmail?: string;
    contactPhone?: string;
    address?: string;
    status: string;
    offboardedAt?: Date;
    createdBy?: Types.ObjectId;
}
export declare const ExternalOrganisationSchema: import("mongoose").Schema<ExternalOrganisation, import("mongoose").Model<ExternalOrganisation, any, any, any, any, any, ExternalOrganisation>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    name?: import("mongoose").SchemaDefinitionProperty<string, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<string, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    offboardedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    address?: import("mongoose").SchemaDefinitionProperty<string | undefined, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    createdBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    isCrossBorder?: import("mongoose").SchemaDefinitionProperty<boolean | undefined, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    registrationNumber?: import("mongoose").SchemaDefinitionProperty<string | undefined, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    jurisdiction?: import("mongoose").SchemaDefinitionProperty<string | undefined, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    contactEmail?: import("mongoose").SchemaDefinitionProperty<string | undefined, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    contactPhone?: import("mongoose").SchemaDefinitionProperty<string | undefined, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, ExternalOrganisation>;
