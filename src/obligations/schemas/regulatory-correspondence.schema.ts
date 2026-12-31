import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'regulatory_correspondence' })
export class RegulatoryCorrespondence extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Entity', required: true }) entityId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Client' }) clientId?: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Regulator' }) regulatorId?: Types.ObjectId;
  @Prop({
    default: 'query',
    enum: [
      'query',
      'inspection',
      'audit',
      'information_request',
      'deficiency_notice',
      'enforcement_notice',
      'sanction',
      'general',
    ],
  })
  correspondenceType: string;
  @Prop({ required: true }) subject: string;
  @Prop() referenceNumber?: string;
  @Prop({ default: Date.now }) receivedDate: Date;
  @Prop() responseDeadline?: Date;
  @Prop() remediationCommitment?: string;
  @Prop() responseSubmittedAt?: Date;
  @Prop({ default: 'open', enum: ['open', 'responded', 'remediation_in_progress', 'closed'] })
  status: string;
  @Prop({ type: Types.ObjectId, ref: 'Obligation' }) generatedObligationId?: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Task' }) generatedTaskId?: Types.ObjectId;
}

export const RegulatoryCorrespondenceSchema =
  SchemaFactory.createForClass(RegulatoryCorrespondence);
