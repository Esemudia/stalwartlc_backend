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
