import { Document, Types } from 'mongoose';
export declare class ExternalOrganisation extends Document {
    name: string;
    organisationType?: string;
    services?: string[];
    relationshipPartner?: string;
    conflictCleared?: boolean;
    conflictClearedAt?: Date;
    confidentialityTermsRef?: string;
    disclosureAuthorityConfirmed?: boolean;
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
    organisationType?: import("mongoose").SchemaDefinitionProperty<string | undefined, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    services?: import("mongoose").SchemaDefinitionProperty<string[] | undefined, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    relationshipPartner?: import("mongoose").SchemaDefinitionProperty<string | undefined, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    conflictCleared?: import("mongoose").SchemaDefinitionProperty<boolean | undefined, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    conflictClearedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    confidentialityTermsRef?: import("mongoose").SchemaDefinitionProperty<string | undefined, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    disclosureAuthorityConfirmed?: import("mongoose").SchemaDefinitionProperty<boolean | undefined, ExternalOrganisation, Document<unknown, {}, ExternalOrganisation, {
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
