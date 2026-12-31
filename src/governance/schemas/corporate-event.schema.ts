import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'corporate_events' })
export class CorporateEvent extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Entity', required: true }) entityId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Client' }) clientId?: Types.ObjectId;
  @Prop({ required: true }) eventType: string;
  @Prop({ required: true }) title: string;
  @Prop({ required: true }) effectiveDate: Date;
  @Prop() description?: string;
  @Prop({ default: false }) verified: boolean;
  @Prop({ type: Types.ObjectId, ref: 'User' }) verifiedBy?: Types.ObjectId;
  @Prop() verifiedAt?: Date;
  @Prop({ type: [Types.ObjectId], default: [] }) generatedObligationIds: Types.ObjectId[];
  @Prop({ type: [Types.ObjectId], default: [] }) generatedTaskIds: Types.ObjectId[];
  @Prop({ type: Types.ObjectId, ref: 'Approval' }) generatedApprovalId?: Types.ObjectId;
}

export const CorporateEventSchema = SchemaFactory.createForClass(CorporateEvent);
