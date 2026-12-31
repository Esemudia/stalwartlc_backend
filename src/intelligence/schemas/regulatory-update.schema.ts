import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'regulatory_updates' })
export class RegulatoryUpdate extends Document {
  @Prop({ required: true }) title: string;
  @Prop({ default: 'Nigeria' }) jurisdiction: string;
  @Prop() authority?: string;
  @Prop() effectiveDate?: Date;
  @Prop({ required: true }) summary: string;
  @Prop({ type: [Types.ObjectId], ref: 'Entity', default: [] }) impactedEntityIds: Types.ObjectId[];
  @Prop({
    default: 'pending_review',
    enum: ['pending_review', 'verified', 'rule_activated', 'dismissed'],
  })
  verificationStatus: string;
  @Prop() verifiedBy?: string;
  @Prop() verifiedAt?: Date;
  @Prop({ type: Types.ObjectId, ref: 'ObligationRule' }) activatedRuleId?: Types.ObjectId;
}

export const RegulatoryUpdateSchema = SchemaFactory.createForClass(RegulatoryUpdate);
