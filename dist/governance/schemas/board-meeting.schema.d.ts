import { Document, Types } from 'mongoose';
export declare class BoardMeeting extends Document {
    entityId: Types.ObjectId;
    clientId?: Types.ObjectId;
    title: string;
    meetingType: string;
    scheduledDate: Date;
    noticeDate?: Date;
    quorumRequired: number;
    quorumMet: boolean;
    attendees: Array<{
        name: string;
        role?: string;
        present: boolean;
        apology?: boolean;
    }>;
    agendaItems?: Array<{
        title: string;
        presenter?: string;
        votesFor?: number;
        votesAgainst?: number;
        abstentions?: number;
        outcome?: string;
    }>;
    packItems: string[];
    packDocUrl?: string;
    minutesSummary?: string;
    minutesComments?: Array<{
        author: string;
        comment: string;
        createdAt: Date;
    }>;
    minutesStatus: string;
    executedMinutesUrl?: string;
    eSignatureStatus?: string;
    lockedAt?: Date;
    resolutions: Array<{
        _id?: Types.ObjectId;
        title: string;
        reference?: string;
        approvingBody?: string;
        status: string;
        assignedToId?: string;
        dueDate?: Date;
        generatedTaskId?: string;
        generatedObligationId?: string;
    }>;
}
export declare const BoardMeetingSchema: import("mongoose").Schema<BoardMeeting, import("mongoose").Model<BoardMeeting, any, any, any, any, any, BoardMeeting>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, BoardMeeting, Document<unknown, {}, BoardMeeting, {
    id: string;
}, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
    _id: Types.ObjectId;
}> & {
    __v: number;
}, "id"> & import("mongoose").HydratedDocumentOverrides<{
    id: string;
}>, {
    _id?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    title?: import("mongoose").SchemaDefinitionProperty<string, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    clientId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId | undefined, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    entityId?: import("mongoose").SchemaDefinitionProperty<Types.ObjectId, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    attendees?: import("mongoose").SchemaDefinitionProperty<{
        name: string;
        role?: string;
        present: boolean;
        apology?: boolean;
    }[], BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    meetingType?: import("mongoose").SchemaDefinitionProperty<string, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    scheduledDate?: import("mongoose").SchemaDefinitionProperty<Date, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    noticeDate?: import("mongoose").SchemaDefinitionProperty<Date | undefined, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    quorumRequired?: import("mongoose").SchemaDefinitionProperty<number, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    quorumMet?: import("mongoose").SchemaDefinitionProperty<boolean, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    agendaItems?: import("mongoose").SchemaDefinitionProperty<{
        title: string;
        presenter?: string;
        votesFor?: number;
        votesAgainst?: number;
        abstentions?: number;
        outcome?: string;
    }[] | undefined, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    packItems?: import("mongoose").SchemaDefinitionProperty<string[], BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    packDocUrl?: import("mongoose").SchemaDefinitionProperty<string | undefined, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    minutesSummary?: import("mongoose").SchemaDefinitionProperty<string | undefined, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    minutesComments?: import("mongoose").SchemaDefinitionProperty<{
        author: string;
        comment: string;
        createdAt: Date;
    }[] | undefined, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    minutesStatus?: import("mongoose").SchemaDefinitionProperty<string, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    executedMinutesUrl?: import("mongoose").SchemaDefinitionProperty<string | undefined, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    eSignatureStatus?: import("mongoose").SchemaDefinitionProperty<string | undefined, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    lockedAt?: import("mongoose").SchemaDefinitionProperty<Date | undefined, BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
    resolutions?: import("mongoose").SchemaDefinitionProperty<{
        _id?: Types.ObjectId;
        title: string;
        reference?: string;
        approvingBody?: string;
        status: string;
        assignedToId?: string;
        dueDate?: Date;
        generatedTaskId?: string;
        generatedObligationId?: string;
    }[], BoardMeeting, Document<unknown, {}, BoardMeeting, {
        id: string;
    }, import("mongoose").DefaultSchemaOptions> & Omit<BoardMeeting & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    }, "id"> & import("mongoose").HydratedDocumentOverrides<{
        id: string;
    }>> | undefined;
}, BoardMeeting>;
