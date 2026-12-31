import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'obligations' })
export class Obligation extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Entity', required: true }) entityId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Client' }) clientId?: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Matter' }) engagementId?: Types.ObjectId;
  @Prop({
    default: 'statute',
    enum: ['statute', 'licence', 'contract', 'board_resolution', 'regulatory_notice'],
  })
  sourceType: string;
  @Prop({ type: Types.ObjectId }) sourceId?: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Regulator' }) regulatorId?: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'ObligationRule' }) ruleId?: Types.ObjectId;
  @Prop({ required: true }) title: string;
  @Prop() description?: string;
  @Prop({ required: true }) legalDeadline: Date;
  @Prop() internalDeadline?: Date;
  @Prop() originalDeadline?: Date;
  @Prop({
    type: [
      {
        previousDeadline: Date,
        newDeadline: Date,
        reason: String,
        approvedBy: String,
        extendedAt: Date,
      },
    ],
    default: [],
  })
  extensionHistory: Array<{
    previousDeadline: Date;
    newDeadline: Date;
    reason: string;
    approvedBy: string;
    extendedAt: Date;
  }>;
  @Prop({ type: Types.ObjectId, ref: 'User' }) ownerId?: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'User' }) supervisorId?: Types.ObjectId;
  @Prop({
    default: 'upcoming',
    enum: ['upcoming', 'due_soon', 'overdue', 'completed', 'extended'],
  })
  status: string;
  @Prop({ type: [String], default: [] }) evidenceDocIds: string[];
  @Prop() closureNotes?: string;
  @Prop() completedAt?: Date;
  @Prop() lastReminderDays?: number;
  @Prop({ default: 'verified', enum: ['verified', 'client_supplied'] }) dataConfidence?: string;
}

export const ObligationSchema = SchemaFactory.createForClass(Obligation);
