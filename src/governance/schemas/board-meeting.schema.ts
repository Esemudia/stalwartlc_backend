import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'board_meetings' })
export class BoardMeeting extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Entity', required: true }) entityId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Client' }) clientId?: Types.ObjectId;
  @Prop({ required: true }) title: string;
  @Prop({
    default: 'Board Meeting',
    enum: ['Board Meeting', 'Committee Meeting', 'AGM', 'EGM', 'Written / Circular Resolution'],
  })
  meetingType: string;
  @Prop({ required: true }) scheduledDate: Date;
  @Prop() noticeDate?: Date;
  @Prop({ default: 2 }) quorumRequired: number;
  @Prop({ default: false }) quorumMet: boolean;
  @Prop({
    type: [
      {
        name: String,
        role: String,
        present: { type: Boolean, default: false },
        apology: { type: Boolean, default: false },
      },
    ],
    default: [],
  })
  attendees: Array<{ name: string; role?: string; present: boolean; apology?: boolean }>;
  @Prop({
    type: [
      {
        title: String,
        presenter: String,
        votesFor: { type: Number, default: 0 },
        votesAgainst: { type: Number, default: 0 },
        abstentions: { type: Number, default: 0 },
        outcome: { type: String, default: 'pending' },
      },
    ],
    default: [],
  })
  agendaItems?: Array<{
    title: string;
    presenter?: string;
    votesFor?: number;
    votesAgainst?: number;
    abstentions?: number;
    outcome?: string;
  }>;
  @Prop({ type: [String], default: [] }) packItems: string[];
  @Prop() packDocUrl?: string;
  @Prop() minutesSummary?: string;
  @Prop({
    type: [{ author: String, comment: String, createdAt: Date }],
    default: [],
  })
  minutesComments?: Array<{ author: string; comment: string; createdAt: Date }>;
  @Prop({ default: 'draft', enum: ['draft', 'approved', 'locked'] }) minutesStatus: string;
  @Prop() executedMinutesUrl?: string;
  @Prop({ default: 'pending', enum: ['pending', 'sent', 'signed'] }) eSignatureStatus?: string;
  @Prop() lockedAt?: Date;
  @Prop({
    type: [
      {
        title: String,
        reference: String,
        approvingBody: String,
        status: { type: String, default: 'open' },
        assignedToId: String,
        dueDate: Date,
        generatedTaskId: String,
        generatedObligationId: String,
      },
    ],
    default: [],
  })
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

export const BoardMeetingSchema = SchemaFactory.createForClass(BoardMeeting);
