import { Document } from 'mongoose';
export declare class Regulator extends Document {
    name: string;
    jurisdiction: string;
    sector?: string;
    website?: string;
    status: string;
}
export declare const RegulatorSchema: import("mongoose").Schema<Regulator, import("mongoose").Model<Regulator, any, any, any, any, any, Regulator>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Regulator, Document<unknown, {}, Regulator, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<Regulator & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    name?: import("mongoose").SchemaDefinitionProperty<string, Regulator, Document<unknown, {}, Regulator, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Regulator & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    _id?: import("mongoose").SchemaDefinitionProperty<import("mongoose").Types.ObjectId, Regulator, Document<unknown, {}, Regulator, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Regulator & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    status?: import("mongoose").SchemaDefinitionProperty<string, Regulator, Document<unknown, {}, Regulator, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Regulator & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    jurisdiction?: import("mongoose").SchemaDefinitionProperty<string, Regulator, Document<unknown, {}, Regulator, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Regulator & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    sector?: import("mongoose").SchemaDefinitionProperty<string | undefined, Regulator, Document<unknown, {}, Regulator, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Regulator & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    website?: import("mongoose").SchemaDefinitionProperty<string | undefined, Regulator, Document<unknown, {}, Regulator, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<Regulator & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, Regulator>;
