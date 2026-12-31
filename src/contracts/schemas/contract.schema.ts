import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'contracts' })
export class Contract extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Entity', required: true }) entityId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Client' }) clientId?: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Matter' }) engagementId?: Types.ObjectId;
  @Prop({ required: true }) title: string;
  @Prop({ required: true }) counterparty: string;
  @Prop() effectiveDate?: Date;
  @Prop() expiryDate?: Date;
  @Prop() renewalNoticeDate?: Date;
  @Prop({ default: 'Nigerian Law' }) governingLaw?: string;
  @Prop() contractValue?: string;
  @Prop({
    default: 'active',
    enum: ['active', 'in_negotiation', 'default_notice', 'terminated', 'expired'],
  })
  status: string;
  @Prop({
    default: 'post_closing',
    enum: ['due_diligence', 'drafting', 'signing', 'closing', 'post_closing'],
  })
  transactionPhase?: string;
  @Prop({
    type: [
      {
        clauseRef: String,
        obligationSummary: String,
        dueDate: Date,
        ownerId: String,
        status: { type: String, default: 'open' },
      },
    ],
    default: [],
  })
  clauses: Array<{
    clauseRef: string;
    obligationSummary: string;
    dueDate?: Date;
    ownerId?: string;
    status: string;
  }>;
  @Prop({
    type: [
      {
        noticeDate: Date,
        curePeriodDays: Number,
        cureDeadline: Date,
        description: String,
        status: { type: String, default: 'open' },
      },
    ],
    default: [],
  })
  defaults: Array<{
    noticeDate: Date;
    curePeriodDays: number;
    cureDeadline: Date;
    description: string;
    status: string;
  }>;
  @Prop({
    type: [
      {
        title: String,
        issueType: String,
        decision: String,
        decidedBy: String,
        decidedAt: Date,
        status: { type: String, default: 'open' },
      },
    ],
    default: [],
  })
  issuesAndDecisions: Array<{
    title: string;
    issueType?: string;
    decision?: string;
    decidedBy?: string;
    decidedAt?: Date;
    status: string;
  }>;
}

export const ContractSchema = SchemaFactory.createForClass(Contract);
