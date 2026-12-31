import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Message extends Document {
  @Prop() subject?: string;
  @Prop() from?: string;
  @Prop() senderName?: string;
  @Prop() to?: string;
  @Prop() recipientName?: string;
  @Prop({ type: [String], default: [] }) cc?: string[];
  @Prop({ type: [String], default: [] }) bcc?: string[];
  @Prop() body?: string;
  @Prop() message?: string; // backwards compatibility
  @Prop() nextStep?: string; // Action / Next Step attached to an update
  @Prop() followUpDate?: Date; // Follow-up calendar date/time
  @Prop() followUpTime?: string;
  @Prop() followUpLocation?: string;
  @Prop({ type: Types.ObjectId, ref: 'Event' }) followUpEventId?: Types.ObjectId;
  @Prop() requestType?: string; // 'instruction' | 'matter_request' | 'document_request' | 'meeting_request'
  @Prop() priority?: string; // 'normal' | 'urgent'
  @Prop() requestStatus?: string; // 'pending' | 'acknowledged' | 'in_progress' | 'completed'
  @Prop() adminResponse?: string;
  @Prop() respondedBy?: string;
  @Prop() respondedAt?: Date;
  @Prop({ default: 'inbound' }) direction: string; // 'inbound' | 'outbound'
  @Prop({ default: 'received' }) status: string; // 'received' | 'sent' | 'draft'
  @Prop({ type: Types.ObjectId, ref: 'Matter' }) matterId?: Types.ObjectId;
  @Prop() matterTitle?: string;
  @Prop({ type: Types.ObjectId, ref: 'Client' }) clientId?: Types.ObjectId;
  @Prop() clientName?: string;
  @Prop({ type: Types.ObjectId, ref: 'User' }) senderId?: Types.ObjectId;
  @Prop({ type: Types.ObjectId, ref: 'User' }) recipientId?: Types.ObjectId;
  @Prop({ type: [Object], default: [] }) attachments?: any[]; // { name, size, type, url }
  @Prop({ default: false }) isStarred?: boolean;
  @Prop({ default: false }) isRead?: boolean;
  @Prop() readAt?: Date;
  @Prop({ default: 'mail.stalwartlc.com' }) mxServer?: string;
  @Prop() messageId?: string;
  @Prop() threadId?: string;
  @Prop({ default: 'email' }) channel?: string; // 'email' | 'chat' | 'client_update'
  @Prop({
    default: 'client_shared',
    enum: ['internal_stalwart', 'joint_legal_team', 'workstream', 'client_shared'],
  })
  channelScope?: string;
  @Prop({ type: Types.ObjectId, ref: 'Workstream' }) workstreamId?: Types.ObjectId;
  @Prop({ default: 'general' }) category?: string; // 'general' | 'client_update'
  @Prop({ type: [String], default: [] }) deliveryChannels?: string[]; // ['message', 'email']
  @Prop({ default: 'not_configured' }) emailStatus?: string; // 'sent' | 'failed' | 'not_configured' | 'skipped'
  @Prop() emailProvider?: string;
  @Prop() emailError?: string;
  @Prop() senderAvatar?: string;
  @Prop() senderRole?: string;
  @Prop() sentAt?: Date;
  @Prop({ default: Date.now }) receivedAt?: Date;
  @Prop() createdAt?: Date;
  @Prop() updatedAt?: Date;
}

export const MessageSchema = SchemaFactory.createForClass(Message);