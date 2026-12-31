import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'risk_register' })
export class RiskItem extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Entity', required: true }) entityId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Client' }) clientId?: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Matter' }) engagementId?: Types.ObjectId;
  @Prop({
    default: 'obligation',
    enum: ['obligation', 'licence', 'contract', 'litigation', 'governance', 'other'],
  })
  sourceType: string;
  @Prop({ type: Types.ObjectId }) sourceId?: Types.ObjectId;
  @Prop({ required: true }) title: string;
  @Prop({ default: 3, min: 1, max: 5 }) likelihood: number;
  @Prop({ default: 3, min: 1, max: 5 }) impact: number;
  @Prop({ default: 'medium', enum: ['low', 'medium', 'high', 'critical'] }) rating: string;
  @Prop() mitigation?: string;
  @Prop() residualRisk?: string;
  @Prop({ default: 'verified', enum: ['verified', 'client_supplied'] }) dataConfidence: string;
  @Prop({ default: 'open', enum: ['open', 'mitigated', 'accepted', 'closed'] }) status: string;
  @Prop() reviewedBy?: string;
}

export const RiskItemSchema = SchemaFactory.createForClass(RiskItem);
