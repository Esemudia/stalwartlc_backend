import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Notification, NotificationSchema } from './schemas/notification.schema';
import { NotificationsController } from './notifications.controller';
import { NotificationService } from './notification.service';
import { CommunicationsModule } from '../communications/communications.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Notification.name, schema: NotificationSchema }]),
    CommunicationsModule,
  ],
  providers: [NotificationService],
  controllers: [NotificationsController],
  exports: [MongooseModule, NotificationService],
})
export class NotificationsModule {}
