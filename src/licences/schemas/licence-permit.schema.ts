import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'licences_permits' })
export class LicencePermit extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Entity', required: true }) entityId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Client' }) clientId?: Types.ObjectId;
  @Prop({
    default: 'permit',
    enum: ['OPL', 'OML', 'lease', 'permit', 'approval', 'other'],
  })
  instrumentType: string;
  @Prop({ required: true }) title: string;
  @Prop() referenceNumber?: string;
  @Prop() issuingAuthority?: string;
  @Prop({ type: [{ party: String, percentage: Number }], default: [] })
  participatingInterests: Array<{ party: string; percentage: number }>;
  @Prop() grantDate?: Date;
  @Prop({ required: true }) expiryDate: Date;
  @Prop() renewalApplicationDeadline?: Date;
  @Prop() internalPrepDate?: Date;
  @Prop() fees?: string;
  @Prop({
    default: 'active',
    enum: ['active', 'renewal_in_progress', 'expired', 'relinquished'],
  })
  status: string;
}

export const LicencePermitSchema = SchemaFactory.createForClass(LicencePermit);
