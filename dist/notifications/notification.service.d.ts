import { Model } from 'mongoose';
import { Notification } from './schemas/notification.schema';
import { EmailService } from '../communications/email.service';
export declare class NotificationService {
    private readonly notificationModel;
    private readonly emailService;
    private readonly logger;
    constructor(notificationModel: Model<Notification>, emailService: EmailService);
    dispatch(params: {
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
    }): Promise<Notification | null>;
}
