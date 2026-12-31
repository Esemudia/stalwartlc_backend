import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'contracts' })
export class Contract extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Entity', required: true }) entityId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Client' }) clientId?: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Matter' }) engagementId?: Types.ObjectId;
  @Prop({ required: true }) title: string;
  @Prop() contractReference?: string;
  @Prop() category?: string;
  @Prop({ required: true }) counterparty: string;
  @Prop() effectiveDate?: Date;
  @Prop() expiryDate?: Date;
  @Prop() renewalNoticeDate?: Date;
  @Prop() terminationNoticeDate?: Date;
  @Prop() term?: string;
  @Prop({ default: 'Nigerian Law' }) governingLaw?: string;
  @Prop() disputeMechanism?: string;
  @Prop() contractValue?: string;
  @Prop({ default: 'NGN' }) currency?: string;
  @Prop() executedDocUrl?: string;
  @Prop({
    type: [{ amendmentRef: String, date: Date, summary: String }],
    default: [],
  })
  amendments?: Array<{ amendmentRef: string; date: Date; summary: string }>;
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
        responsibleParty: { type: String, default: 'client' },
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
    responsibleParty?: string;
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
        waiverOrVariation: String,
        claimStatus: String,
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
    waiverOrVariation?: string;
    claimStatus?: string;
    status: string;
  }>;
  @Prop({
    type: [
      {
        title: String,
        phase: String,
        dependency: String,
        owner: String,
        status: { type: String, default: 'pending' },
      },
    ],
    default: [],
  })
  transactionChecklist?: Array<{
    title: string;
    phase: string;
    dependency?: string;
    owner?: string;
    status: string;
  }>;
  @Prop({
    type: [
      {
        title: String,
        issueType: String,
        options: String,
        proposalVsDecision: { type: String, default: 'proposal' },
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
    options?: string;
    proposalVsDecision?: string;
    decision?: string;
    decidedBy?: string;
    decidedAt?: Date;
    status: string;
  }>;
}

export const ContractSchema = SchemaFactory.createForClass(Contract);
