import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'workstreams' })
export class Workstream extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Matter', required: true }) engagementId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'ExternalOrganisation' }) organisationId?: Types.ObjectId;
  @Prop({ required: true }) title: string;
  @Prop() jurisdiction?: string;
  @Prop({ default: 'execution' }) phase?: string;
  @Prop() accountablePartner?: string;
  @Prop() scope?: string;
  @Prop({ type: [String], default: [] }) dependencies?: string[];
  @Prop() acceptanceCriteria?: string;
  @Prop() qualitativeReview?: string;
  @Prop({
    type: [
      {
        title: String,
        dueDate: Date,
        internalDueDate: Date,
        status: { type: String, default: 'pending' },
        deliverableSummary: String,
        acceptanceMet: { type: Boolean, default: false },
      },
    ],
    default: [],
  })
  milestones: Array<{
    title: string;
    dueDate?: Date;
    internalDueDate?: Date;
    status: string;
    deliverableSummary?: string;
    acceptanceMet?: boolean;
  }>;
  @Prop({ default: 'fixed', enum: ['fixed', 'capped', 'hourly', 'milestone'] }) feeModel?: string;
  @Prop({ default: 0 }) budgetAmount: number;
  @Prop({ default: 'NGN' }) currency: string;
  @Prop({ default: 0 }) retainerAmount?: number;
  @Prop({ default: 0 }) disbursements?: number;
  @Prop({ default: 0 }) accruedAmount?: number;
  @Prop({ default: 0 }) amountBilled: number;
  @Prop({ default: 0 }) paidAmount?: number;
  @Prop({ default: 0 }) timesheetHours?: number;
  @Prop({ default: 'pending', enum: ['pending', 'approved', 'rejected'] }) feeApprovalStatus?: string;
  @Prop({
    type: [{ description: String, amount: Number, approvedBy: String, approvedAt: Date }],
    default: [],
  })
  variations?: Array<{ description: string; amount: number; approvedBy?: string; approvedAt?: Date }>;
  @Prop({
    type: [
      {
        title: String,
        scheduledAt: Date,
        timezone: String,
        participants: [String],
        agenda: String,
        decisions: String,
        actionItems: [{ title: String, assignedTo: String, generatedTaskId: String }],
      },
    ],
    default: [],
  })
  coordinationMeetings?: Array<{
    title: string;
    scheduledAt: Date;
    timezone?: string;
    participants?: string[];
    agenda?: string;
    decisions?: string;
    actionItems?: Array<{ title: string; assignedTo?: string; generatedTaskId?: string }>;
  }>;
  @Prop({
    default: 'internal_stalwart',
    enum: ['internal_stalwart', 'joint_legal_team', 'client_published'],
  })
  publicationState: string;
  @Prop() offboardedAt?: Date;
}

export const WorkstreamSchema = SchemaFactory.createForClass(Workstream);
