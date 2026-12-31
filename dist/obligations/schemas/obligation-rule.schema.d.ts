import { Document, Types } from 'mongoose';
export declare class ObligationRule extends Document {
    title: string;
    regulatorId?: Types.ObjectId;
    jurisdiction: string;
    ruleType: string;
    frequencyMonths?: number;
    leadDays?: number;
    holidayRule?: string;
    reminderSchedule: number[];
    version: number;
    active: boolean;
    description?: string;
}
export declare const ObligationRuleSchema: import("mongoose").Schema<ObligationRule, import("mongoose").Model<ObligationRule, any, any, any, any, any, ObligationRule>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, ObligationRule, Document<unknown, {}, ObligationRule, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<ObligationRule & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, ObligationRule, Document<unknown, {}, ObligationRule, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObligationRule & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    version?: import("mongoose").SchemaDefinitionProperty<number, ObligationRule, Document<unknown, {}, ObligationRule, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObligationRule & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    title?: import("mongoose").SchemaDefinitionProperty<string, ObligationRule, Document<unknown, {}, ObligationRule, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObligationRule & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    active?: import("mongoose").SchemaDefinitionProperty<boolean, ObligationRule, Document<unknown, {}, ObligationRule, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObligationRule & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    description?: import("mongoose").SchemaDefinitionProperty<string | undefined, ObligationRule, Document<unknown, {}, ObligationRule, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObligationRule & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    jurisdiction?: import("mongoose").SchemaDefinitionProperty<string, ObligationRule, Document<unknown, {}, ObligationRule, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObligationRule & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    regulatorId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, ObligationRule, Document<unknown, {}, ObligationRule, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObligationRule & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    ruleType?: import("mongoose").SchemaDefinitionProperty<string, ObligationRule, Document<unknown, {}, ObligationRule, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObligationRule & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    frequencyMonths?: import("mongoose").SchemaDefinitionProperty<number | undefined, ObligationRule, Document<unknown, {}, ObligationRule, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObligationRule & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    leadDays?: import("mongoose").SchemaDefinitionProperty<number | undefined, ObligationRule, Document<unknown, {}, ObligationRule, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObligationRule & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    holidayRule?: import("mongoose").SchemaDefinitionProperty<string | undefined, ObligationRule, Document<unknown, {}, ObligationRule, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObligationRule & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    reminderSchedule?: import("mongoose").SchemaDefinitionProperty<number[], ObligationRule, Document<unknown, {}, ObligationRule, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<ObligationRule & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, ObligationRule>;
