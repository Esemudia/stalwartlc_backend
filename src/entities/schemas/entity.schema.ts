import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, collection: 'entities' })
export class Entity extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Client', required: true })
  clientId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop()
  rcNumber?: string;

  @Prop({ default: 'Subsidiary' })
  entityType?: string;

  @Prop()
  incorporationDate?: Date;

  @Prop()
  fye?: string;

  @Prop()
  shareCapital?: string;

  @Prop()
  registeredOffice?: string;

  @Prop({ type: Types.ObjectId, ref: 'Entity' })
  parentEntityId?: Types.ObjectId;

  @Prop()
  constitutionDocUrl?: string;

  @Prop()
  auditorName?: string;

  @Prop({ type: Object })
  taxIds?: { tin?: string; vat?: string; cacStatus?: string };

  @Prop({ type: Object })
  governanceRules?: {
    boardQuorum?: number;
    committeeQuorum?: number;
    noticePeriodDays?: number;
    approvalAuthorityNotes?: string;
  };

  @Prop({ default: false })
  isPrimary?: boolean;

  @Prop({ default: 'active' })
  status: string;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  createdBy?: Types.ObjectId;
}

export const EntitySchema = SchemaFactory.createForClass(Entity);
