import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document as MongooseDoc, Types } from 'mongoose';

export const DOCUMENT_CATEGORIES = [
  'Court Processes',
  'Exhibits',
  'Judgement',
  'Ruling',
  'Agreements',
  'Letter',
  'Petition',
  'Affidavit',
  'Court Pleadings',
  'Deed',
  'Will',
  'Trust',
  'Business Documents',
  'General Documents',
  'Others',
] as const;
export type DocumentCategory = typeof DOCUMENT_CATEGORIES[number];

@Schema({ timestamps: true, collection: 'documents' })
export class AppDocument extends MongooseDoc {
  @Prop({ required: true, unique: true }) documentNumber: string;
  @Prop({ required: true }) name: string;
  @Prop({ required: true }) originalFileName: string;
  @Prop({ type: Types.ObjectId, ref: 'Client' }) clientId?: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Matter' }) matterId?: Types.ObjectId;
  @Prop({
    default: 'Court Processes',
    enum: [
      ...DOCUMENT_CATEGORIES,
      'court_processes',
      'exhibits',
      'court_process',
      'exhibit',
      'pleading',
      'evidence',
      'brief',
      'contract',
      'correspondence',
      'other',
    ],
  })
  category?: string;
  @Prop() description?: string;
  @Prop({ default: 1 }) currentVersion: number;
  @Prop({ default: 'draft' }) status: string;
  @Prop({ default: 'standard' }) confidentiality: string;
  @Prop({ type: [String], default: [] }) tags: string[];
  @Prop({ type: Types.ObjectId, ref: 'User' }) uploadedBy: Types.ObjectId;
  @Prop() fileUrl?: string;
  @Prop() filePath?: string;
  @Prop({ required: true }) filingdate?: Date;
}

export const AppDocumentSchema = SchemaFactory.createForClass(AppDocument);