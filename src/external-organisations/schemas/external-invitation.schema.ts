import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'external_invitations' })
export class ExternalInvitation extends Document {
  @Prop({ type: Types.ObjectId, ref: 'ExternalOrganisation', required: true })
  organisationId: Types.ObjectId;

  @Prop({ required: true })
  email: string;

  @Prop()
  firstName?: string;

  @Prop()
  lastName?: string;

  @Prop({ default: 'external_partner', enum: ['external_partner', 'external_adviser', 'auditor'] })
  role: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Matter' }], default: [] })
  assignedMatterIds: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], default: [] })
  assignedWorkstreamIds?: Types.ObjectId[];

  @Prop({ default: 'approved', enum: ['approved', 'pending_approval', 'rejected'] })
  approvalStatus?: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  nominatedBy?: Types.ObjectId;

  @Prop({
    type: {
      canUpload: { type: Boolean, default: true },
      canDownload: { type: Boolean, default: true },
      canComment: { type: Boolean, default: true },
    },
    default: { canUpload: true, canDownload: true, canComment: true },
  })
  permissions?: { canUpload: boolean; canDownload: boolean; canComment: boolean };

  @Prop({ required: true })
  tokenHash: string;

  @Prop({ required: true })
  expiresAt: Date;

  @Prop()
  accessExpiresAt?: Date;

  @Prop()
  acceptedAt?: Date;

  @Prop()
  revokedAt?: Date;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  invitedBy?: Types.ObjectId;
}

export const ExternalInvitationSchema = SchemaFactory.createForClass(ExternalInvitation);
