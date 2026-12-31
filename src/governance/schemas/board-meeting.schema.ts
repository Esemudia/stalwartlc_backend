import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'board_meetings' })
export class BoardMeeting extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Entity', required: true }) entityId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Client' }) clientId?: Types.ObjectId;
  @Prop({ required: true }) title: string;
  @Prop({ default: 'Board Meeting' }) meetingType: string;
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
      },
    ],
    default: [],
  })
  attendees: Array<{ name: string; role?: string; present: boolean }>;
  @Prop({ type: [String], default: [] }) packItems: string[];
  @Prop() packDocUrl?: string;
  @Prop() minutesSummary?: string;
  @Prop({ default: 'draft', enum: ['draft', 'approved', 'locked'] }) minutesStatus: string;
  @Prop() lockedAt?: Date;
  @Prop({
    type: [
      {
        title: String,
        status: { type: String, default: 'open' },
        assignedToId: String,
        dueDate: Date,
        generatedTaskId: String,
      },
    ],
    default: [],
  })
  resolutions: Array<{
    _id?: Types.ObjectId;
    title: string;
    status: string;
    assignedToId?: string;
    dueDate?: Date;
    generatedTaskId?: string;
  }>;
}

export const BoardMeetingSchema = SchemaFactory.createForClass(BoardMeeting);
