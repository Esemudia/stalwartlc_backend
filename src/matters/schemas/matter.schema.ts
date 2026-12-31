import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export const COURTS = [
  'State High Court',
  'Federal High Court',
  'Court of Appeal',
  'Supreme Court',
] as const;
export type CourtName = typeof COURTS[number];

export const NIGERIAN_STATES = [
  'Abia',
  'Adamawa',
  'Akwa Ibom',
  'Anambra',
  'Bauchi',
  'Bayelsa',
  'Benue',
  'Borno',
  'Cross River',
  'Delta',
  'Ebonyi',
  'Edo',
  'Ekiti',
  'Enugu',
  'FCT - Abuja',
  'Gombe',
  'Imo',
  'Jigawa',
  'Kaduna',
  'Kano',
  'Katsina',
  'Kebbi',
  'Kogi',
  'Kwara',
  'Lagos',
  'Nasarawa',
  'Niger',
  'Ogun',
  'Ondo',
  'Osun',
  'Oyo',
  'Plateau',
  'Rivers',
  'Sokoto',
  'Taraba',
  'Yobe',
  'Zamfara',
] as const;
export type NigerianState = typeof NIGERIAN_STATES[number];

@Schema({ timestamps: true })
export class Matter extends Document {
  @Prop({ required: true, unique: true }) matterNumber: string;
  @Prop({ required: true }) title: string;
  @Prop({ type: Types.ObjectId, ref: 'Client', required: true }) clientId: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'Entity' }) entityId?: Types.ObjectId;
  @Prop({ default: 'Legal Matter' }) engagementType?: string;
  @Prop({
    default: 'internal',
    enum: ['internal', 'stalwart_led_collaborative', 'external_led_collaborative'],
  })
  engagementMode?: string;
  @Prop({ type: Types.ObjectId, ref: 'ExternalOrganisation' }) leadOrganisationId?: Types.ObjectId;
  @Prop({
    default: 'client_published',
    enum: ['internal_stalwart', 'joint_legal_team', 'client_published'],
  })
  publicationState?: string;
  @Prop({ type: [{ type: Types.ObjectId, ref: 'ExternalOrganisation' }], default: [] })
  externalOrganisationIds?: Types.ObjectId[];
  @Prop() description?: string;
  @Prop({ default: 'Litigation' }) matterType?: string;
  @Prop() suitNumber?: string;
  @Prop({ enum: [...COURTS, ''] }) courtName?: string;
  @Prop() state?: string;
  @Prop({ default: 'active' }) status: string;
  @Prop({ default: 'normal' }) priority: string;
  @Prop({ type: Types.ObjectId, ref: 'User' }) assignedPartnerId?: Types.ObjectId;
  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }] }) assignedLawyerIds: Types.ObjectId[];
  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }] }) paralegalIds: Types.ObjectId[];
  @Prop({ type: Object }) court?: { name?: string, suitNumber?: string, caseNumber?: string, location?: string, judge?: string, division?: string };
  @Prop() opposingParty?: string;
  @Prop() opposingCounsel?: string;
  @Prop({ type: Object }) opposingCounselDetails?: {
    name?: string;
    firm?: string;
    phone?: string;
    email?: string;
    address?: string;
  };
  @Prop() policeStation?: string;
  @Prop() investigatingOfficer?: string;
  @Prop() investigationRef?: string;
  @Prop() transactionRef?: string;
  @Prop() transactionValue?: string;
  @Prop() counterparty?: string;
  @Prop({ type: Object }) importantDates?: { filingDate?: Date, nextCourtDate?: Date, deadline?: Date };
  @Prop({ default: Date.now }) openedAt: Date;
  @Prop() closedAt?: Date;
  @Prop({ type: Types.ObjectId, ref: 'User' }) createdBy: Types.ObjectId;
}

export const MatterSchema = SchemaFactory.createForClass(Matter);