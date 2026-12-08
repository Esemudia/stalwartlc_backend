import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document as MongooseDoc, Types } from 'mongoose';

export type DocumentAlterationType = 'edit' | 'delete' | 'replace_file' | 'other';
export type DocumentAlterationStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

@Schema({ timestamps: true, collection: 'document_alteration_requests' })
export class DocumentAlterationRequest extends MongooseDoc {
  @Prop({ type: Types.ObjectId, ref: 'AppDocument', required: true })
  documentId: Types.ObjectId;

  @Prop() documentName?: string;
  @Prop() documentNumber?: string;
  @Prop({ type: Types.ObjectId, ref: 'Matter' }) matterId?: Types.ObjectId;

  @Prop({
    required: true,
    enum: ['edit', 'delete', 'replace_file', 'other'],
    default: 'edit',
  })
  actionType: DocumentAlterationType;

  @Prop({
    required: true,
    enum: ['pending', 'approved', 'rejected', 'cancelled'],
    default: 'pending',
  })
  status: DocumentAlterationStatus;

  @Prop({ type: Object, default: {} })
  proposedChanges?: Record<string, any>;

  @Prop({ type: Object, default: {} })
  previousValues?: Record<string, any>;

  @Prop({ required: true })
  reason: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  requestedById?: Types.ObjectId;

  @Prop({ required: true })
  requestedByName: string;

  @Prop()
  requestedByEmail?: string;

  @Prop({ required: true })
  requestedByRole: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  reviewedById?: Types.ObjectId;

  @Prop()
  reviewedByName?: string;

  @Prop()
  reviewedByRole?: string;

  @Prop()
  reviewedAt?: Date;

  @Prop()
  reviewNote?: string;
}

export const DocumentAlterationRequestSchema = SchemaFactory.createForClass(
  DocumentAlterationRequest,
);
