import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true, collection: 'regulators' })
export class Regulator extends Document {
  @Prop({ required: true }) name: string;
  @Prop({ default: 'Nigeria' }) jurisdiction: string;
  @Prop() sector?: string;
  @Prop() website?: string;
  @Prop({ default: 'active' }) status: string;
}

export const RegulatorSchema = SchemaFactory.createForClass(Regulator);
