import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'workstreams' })
export class Workstream extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Matter', required: true }) engagementId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'ExternalOrganisation' }) organisationId?: Types.ObjectId;
  @Prop({ required: true }) title: string;
  @Prop() scope?: string;
  @Prop({
    type: [
      {
        title: String,
        dueDate: Date,
        status: { type: String, default: 'pending' },
        deliverableSummary: String,
      },
    ],
    default: [],
  })
  milestones: Array<{
    title: string;
    dueDate?: Date;
    status: string;
    deliverableSummary?: string;
  }>;
  @Prop({ default: 0 }) budgetAmount: number;
  @Prop({ default: 'NGN' }) currency: string;
  @Prop({ default: 0 }) amountBilled: number;
  @Prop({
    default: 'internal_stalwart',
    enum: ['internal_stalwart', 'joint_legal_team', 'client_published'],
  })
  publicationState: string;
  @Prop() offboardedAt?: Date;
}

export const WorkstreamSchema = SchemaFactory.createForClass(Workstream);
