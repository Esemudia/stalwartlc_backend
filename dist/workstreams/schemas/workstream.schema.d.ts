import { Document, Types } from 'mongoose';
export declare class Workstream extends Document {
    engagementId: Types.ObjectId;
    organisationId?: Types.ObjectId;
    title: string;
    scope?: string;
    milestones: Array<{
        title: string;
        dueDate?: Date;
        status: string;
        deliverableSummary?: string;
    }>;
    budgetAmount: number;
    currency: string;
    amountBilled: number;
    publicationState: string;
    offboardedAt?: Date;
}
export declare const WorkstreamSchema: import("mongoose").Schema<Workstream, import("mongoose").Model<Workstream, any, any, any, any, any, Workstream>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Workstream, Document<unknown, {}, Workstream, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    title?: import("mongoose").SchemaDefinitionProperty<string, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    organisationId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    offboardedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    publicationState?: import("mongoose").SchemaDefinitionProperty<string, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    engagementId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    scope?: import("mongoose").SchemaDefinitionProperty<string | undefined, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    milestones?: import("mongoose").SchemaDefinitionProperty<{
        title: string;
        dueDate?: Date;
        status: string;
        deliverableSummary?: string;
    }[], Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    budgetAmount?: import("mongoose").SchemaDefinitionProperty<number, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    currency?: import("mongoose").SchemaDefinitionProperty<string, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    amountBilled?: import("mongoose").SchemaDefinitionProperty<number, Workstream, Document<unknown, {}, Workstream, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Workstream & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Workstream>;
