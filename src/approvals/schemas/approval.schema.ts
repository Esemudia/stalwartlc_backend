import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Approval extends Document {
  @Prop({ type: Types.ObjectId, ref: 'AppDocument' }) documentId?: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Entity' }) entityId?: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Matter' }) engagementId?: Types.ObjectId;
  @Prop({ default: 'document' }) sourceType?: string;
  @Prop({ type: Types.ObjectId }) sourceId?: Types.ObjectId;
  @Prop() title?: string;
  @Prop({ type: Types.ObjectId, ref: 'User', required: true }) requestedBy: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'User' }) assignedReviewerId?: Types.ObjectId;
  @Prop({ default: 'pending', enum: ['pending', 'approved', 'rejected', 'cancelled'] }) status: string;
  @Prop({ type: [String], default: [] }) comments?: string[];
  @Prop() decisionNotes?: string;
  @Prop({ default: Date.now }) requestedAt: Date;
  @Prop() reviewedAt?: Date;
  @Prop({ type: Types.ObjectId, ref: 'User' }) reviewedBy?: Types.ObjectId;
}

export const ApprovalSchema = SchemaFactory.createForClass(Approval);
