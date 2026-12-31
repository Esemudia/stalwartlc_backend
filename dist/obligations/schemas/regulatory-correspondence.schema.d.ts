import { Document, Types } from 'mongoose';
export declare class RegulatoryCorrespondence extends Document {
    entityId: Types.ObjectId;
    clientId?: Types.ObjectId;
    regulatorId?: Types.ObjectId;
    correspondenceType: string;
    subject: string;
    referenceNumber?: string;
    receivedDate: Date;
    responseDeadline?: Date;
    remediationCommitment?: string;
    responseSubmittedAt?: Date;
    status: string;
    generatedObligationId?: Types.ObjectId;
    generatedTaskId?: Types.ObjectId;
}
export declare const RegulatoryCorrespondenceSchema: import("mongoose").Schema<RegulatoryCorrespondence, import("mongoose").Model<RegulatoryCorrespondence, any, any, any, any, any, RegulatoryCorrespondence>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, RegulatoryCorrespondence, Document<unknown, {}, RegulatoryCorrespondence, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryCorrespondence & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, RegulatoryCorrespondence, Document<unknown, {}, RegulatoryCorrespondence, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<string, RegulatoryCorrespondence, Document<unknown, {}, RegulatoryCorrespondence, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    subject?: import("mongoose").SchemaDefinitionProperty<string, RegulatoryCorrespondence, Document<unknown, {}, RegulatoryCorrespondence, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    clientId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, RegulatoryCorrespondence, Document<unknown, {}, RegulatoryCorrespondence, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    entityId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, RegulatoryCorrespondence, Document<unknown, {}, RegulatoryCorrespondence, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    regulatorId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, RegulatoryCorrespondence, Document<unknown, {}, RegulatoryCorrespondence, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    correspondenceType?: import("mongoose").SchemaDefinitionProperty<string, RegulatoryCorrespondence, Document<unknown, {}, RegulatoryCorrespondence, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    referenceNumber?: import("mongoose").SchemaDefinitionProperty<string | undefined, RegulatoryCorrespondence, Document<unknown, {}, RegulatoryCorrespondence, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    receivedDate?: import("mongoose").SchemaDefinitionProperty<Date, RegulatoryCorrespondence, Document<unknown, {}, RegulatoryCorrespondence, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    responseDeadline?: import("mongoose").SchemaDefinitionProperty<Date | undefined, RegulatoryCorrespondence, Document<unknown, {}, RegulatoryCorrespondence, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    remediationCommitment?: import("mongoose").SchemaDefinitionProperty<string | undefined, RegulatoryCorrespondence, Document<unknown, {}, RegulatoryCorrespondence, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    responseSubmittedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, RegulatoryCorrespondence, Document<unknown, {}, RegulatoryCorrespondence, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    generatedObligationId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, RegulatoryCorrespondence, Document<unknown, {}, RegulatoryCorrespondence, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    generatedTaskId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, RegulatoryCorrespondence, Document<unknown, {}, RegulatoryCorrespondence, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<RegulatoryCorrespondence & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, RegulatoryCorrespondence>;
