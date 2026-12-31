import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Notification } from './schemas/notification.schema';
import { EmailService } from '../communications/email.service';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectModel(Notification.name) private readonly notificationModel: Model<Notification>,
    private readonly emailService: EmailService,
  ) {}

  async dispatch(params: {
    recipientId: string;
    recipientEmail?: string;
    recipientPhone?: string;
    recipientName?: string;
    type: string;
    title: string;
    message: string;
    entityType?: string;
    entityId?: string;
    channels?: Array<'portal' | 'email' | 'whatsapp' | 'sms'>;
  }) {
    const channels = params.channels || ['portal'];
    let savedNotification: Notification | null = null;

    if (channels.includes('portal') && Types.ObjectId.isValid(params.recipientId)) {
      savedNotification = await this.notificationModel.create({
        recipientId: new Types.ObjectId(params.recipientId),
        type: params.type,
        title: params.title,
        message: params.message,
        entityType: params.entityType,
        entityId:
          params.entityId && Types.ObjectId.isValid(params.entityId)
            ? new Types.ObjectId(params.entityId)
            : undefined,
        read: false,
      });
    }

    if (channels.includes('email') && params.recipientEmail) {
      try {
        await this.emailService.sendEmail({
          to: params.recipientEmail,
          subject: params.title,
          clientName: params.recipientName || params.recipientEmail,
          senderName: 'Stalwart Law Consult',
          senderRole: 'system',
          body: params.message,
        });
      } catch (err: any) {
        this.logger.warn(`Email notification failed: ${err?.message || err}`);
      }
    }

    if (channels.includes('whatsapp') && params.recipientPhone && process.env.WHATSAPP_WEBHOOK_URL) {
      try {
        await fetch(process.env.WHATSAPP_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: params.recipientPhone,
            title: params.title,
            message: params.message,
          }),
        });
      } catch (err: any) {
        this.logger.warn(`WhatsApp webhook failed: ${err?.message || err}`);
      }
    }

    if (channels.includes('sms') && params.recipientPhone && process.env.SMS_WEBHOOK_URL) {
      try {
        await fetch(process.env.SMS_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: params.recipientPhone,
            message: `${params.title}: ${params.message}`,
          }),
        });
      } catch (err: any) {
        this.logger.warn(`SMS webhook failed: ${err?.message || err}`);
      }
    }

    return savedNotification;
  }
}
