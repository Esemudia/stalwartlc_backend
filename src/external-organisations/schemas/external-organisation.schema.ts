import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'external_organisations' })
export class ExternalOrganisation extends Document {
  @Prop({ required: true })
  name: string;

  @Prop()
  registrationNumber?: string;

  @Prop({ default: 'Nigeria' })
  jurisdiction?: string;

  @Prop({ default: false })
  isCrossBorder?: boolean;

  @Prop()
  contactEmail?: string;

  @Prop()
  contactPhone?: string;

  @Prop()
  address?: string;

  @Prop({ default: 'active', enum: ['active', 'offboarded', 'suspended'] })
  status: string;

  @Prop()
  offboardedAt?: Date;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;
}

export const ExternalOrganisationSchema = SchemaFactory.createForClass(ExternalOrganisation);
