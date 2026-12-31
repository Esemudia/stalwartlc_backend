import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'statutory_registers' })
export class StatutoryRegister extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Entity', required: true }) entityId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Client' }) clientId?: Types.ObjectId;
  @Prop({
    required: true,
    enum: [
      'directors',
      'shareholders',
      'beneficial_owners',
      'secretaries',
      'allotments',
      'charges',
      'powers_of_attorney',
    ],
  })
  registerType: string;
  @Prop({
    type: [
      {
        name: String,
        roleOrCapacity: String,
        holdingOrShare: String,
        effectiveDate: Date,
        endDate: Date,
        status: { type: String, default: 'active' },
        supportingDocIds: [String],
        notes: String,
      },
    ],
    default: [],
  })
  entries: Array<{
    _id?: Types.ObjectId;
    name: string;
    roleOrCapacity?: string;
    holdingOrShare?: string;
    effectiveDate?: Date;
    endDate?: Date;
    status: string;
    supportingDocIds?: string[];
    notes?: string;
  }>;
}

export const StatutoryRegisterSchema = SchemaFactory.createForClass(StatutoryRegister);
