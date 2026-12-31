import { Document, Types } from 'mongoose';
export declare class ExternalInvitation extends Document {
    organisationId: Types.ObjectId;
    email: string;
    firstName?: string;
    lastName?: string;
    role: string;
    assignedMatterIds: Types.ObjectId[];
    assignedWorkstreamIds?: Types.ObjectId[];
    approvalStatus?: string;
    nominatedBy?: Types.ObjectId;
    permissions?: {
        canUpload: boolean;
        canDownload: boolean;
        canComment: boolean;
    };
    tokenHash: string;
    expiresAt: Date;
    accessExpiresAt?: Date;
    acceptedAt?: Date;
    revokedAt?: Date;
    invitedBy?: Types.ObjectId;
}
export declare const ExternalInvitationSchema: import("mongoose").Schema<ExternalInvitation, import("mongoose").Model<ExternalInvitation, any, any, any, any, any, ExternalInvitation>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    firstName?: import("mongoose").SchemaDefinitionProperty<string | undefined, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lastName?: import("mongoose").SchemaDefinitionProperty<string | undefined, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    email?: import("mongoose").SchemaDefinitionProperty<string, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    role?: import("mongoose").SchemaDefinitionProperty<string, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    organisationId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    assignedMatterIds?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId[], ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    accessExpiresAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    permissions?: import("mongoose").SchemaDefinitionProperty<{
        canUpload: boolean;
        canDownload: boolean;
        canComment: boolean;
    } | undefined, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    assignedWorkstreamIds?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId[] | undefined, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    approvalStatus?: import("mongoose").SchemaDefinitionProperty<string | undefined, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    nominatedBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    tokenHash?: import("mongoose").SchemaDefinitionProperty<string, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    expiresAt?: import("mongoose").SchemaDefinitionProperty<Date, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    acceptedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    revokedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    invitedBy?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, ExternalInvitation, Document<unknown, {}, ExternalInvitation, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, ExternalInvitation>;
