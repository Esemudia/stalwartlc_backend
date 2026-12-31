import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'obligation_rules' })
export class ObligationRule extends Document {
  @Prop({ required: true }) title: string;
  @Prop({ type: Types.ObjectId, ref: 'Regulator' }) regulatorId?: Types.ObjectId;
  @Prop({ default: 'Nigeria' }) jurisdiction: string;
  @Prop({
    default: 'recurring',
    enum: ['fixed', 'recurring', 'event_driven', 'fye_relative', 'notice_receipt'],
  })
  ruleType: string;
  @Prop({ default: 12 }) frequencyMonths?: number;
  @Prop({ default: 30 }) leadDays?: number;
  @Prop({ default: 'next_business_day' }) holidayRule?: string;
  @Prop({ type: [Number], default: [90, 60, 30, 14, 7, 1] }) reminderSchedule: number[];
  @Prop({ default: 1 }) version: number;
  @Prop({ default: true }) active: boolean;
  @Prop() description?: string;
}

export const ObligationRuleSchema = SchemaFactory.createForClass(ObligationRule);
