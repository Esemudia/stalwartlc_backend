"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var NotificationService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const notification_schema_1 = require("./schemas/notification.schema");
const email_service_1 = require("../communications/email.service");
let NotificationService = NotificationService_1 = class NotificationService {
    notificationModel;
    emailService;
    logger = new common_1.Logger(NotificationService_1.name);
    constructor(notificationModel, emailService) {
        this.notificationModel = notificationModel;
        this.emailService = emailService;
    }
    async dispatch(params) {
        const channels = params.channels || ['portal'];
        let savedNotification = null;
        if (channels.includes('portal') && mongoose_2.Types.ObjectId.isValid(params.recipientId)) {
            savedNotification = await this.notificationModel.create({
                recipientId: new mongoose_2.Types.ObjectId(params.recipientId),
                type: params.type,
                title: params.title,
                message: params.message,
                entityType: params.entityType,
                entityId: params.entityId && mongoose_2.Types.ObjectId.isValid(params.entityId)
                    ? new mongoose_2.Types.ObjectId(params.entityId)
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
            }
            catch (err) {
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
            }
            catch (err) {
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
            }
            catch (err) {
                this.logger.warn(`SMS webhook failed: ${err?.message || err}`);
            }
        }
        return savedNotification;
    }
};
exports.NotificationService = NotificationService;
exports.NotificationService = NotificationService = NotificationService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(notification_schema_1.Notification.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        email_service_1.EmailService])
], NotificationService);
//# sourceMappingURL=notification.service.js.map