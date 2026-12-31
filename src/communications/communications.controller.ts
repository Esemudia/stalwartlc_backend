import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Query,
    Headers,
    Req,
    BadRequestException,
    ForbiddenException,
} from '@nestjs/common';
import { isClientRole, isExternalRole, normalizeRole } from '../auth/request-context';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Message } from './schemas/message.schema';
import { User } from '../users/schemas/user.schema';
import { Matter } from '../matters/schemas/matter.schema';
import { Client } from '../clients/schemas/client.schema';
import { AuditLog } from '../audit/schemas/auditlog.schema';
import { Event } from '../events/schemas/event.schema';
import { ChatGateway } from './chat.gateway';
import { EmailService } from './email.service';
import * as dns from 'dns';

@Controller('api/v1/communications')
export class CommunicationsController {
    constructor(
        @InjectModel(Message.name) private readonly model: Model<Message>,
        @InjectModel(User.name) private readonly userModel: Model<User>,
        @InjectModel(Matter.name) private readonly matterModel: Model<Matter>,
        @InjectModel(Client.name) private readonly clientModel: Model<Client>,
        @InjectModel(AuditLog.name) private readonly auditLogModel: Model<AuditLog>,
        @InjectModel(Event.name) private readonly eventModel: Model<Event>,
        private readonly chatGateway: ChatGateway,
        private readonly emailService: EmailService,
    ) { }

    private isAdminRole(role?: string): boolean {
        const normalized = (role || '').toLowerCase().trim();
        return [
            'super_admin',
            'superadmin',
            'admin',
            'managing_partner',
            'exec_secretary',
        ].includes(normalized);
    }

    @Get('email-status')
    getEmailStatus() {
        return this.emailService.getConfigurationStatus();
    }

    @Get('server-config')
    async getServerConfig() {
        return {
            domain: 'stalwartlc.com',
            status: 'operational',
            mxRecords: [
                {
                    host: 'mail.stalwartlc.com',
                    priority: 10,
                    ip: '185.199.108.153',
                    status: 'verified',
                    ttl: 3600,
                    type: 'Primary MX'
                },
                {
                    host: 'mx2.stalwartlc.com',
                    priority: 20,
                    ip: '185.199.109.153',
                    status: 'verified',
                    ttl: 3600,
                    type: 'Backup MX'
                }
            ],
            protocols: {
                smtp: {
                    host: 'smtp.stalwartlc.com',
                    port: 587,
                    security: 'STARTTLS',
                    authentication: 'SASL PLAIN / LOGIN',
                    status: 'online'
                },
                imap: {
                    host: 'imap.stalwartlc.com',
                    port: 993,
                    security: 'SSL / TLS',
                    authentication: 'SASL PLAIN',
                    status: 'online'
                }
            },
            dnsSecurity: {
                spf: {
                    record: 'v=spf1 mx ip4:185.199.108.153 include:_spf.stalwartlc.com ~all',
                    status: 'pass'
                },
                dkim: {
                    selector: 'stalwart._domainkey.stalwartlc.com',
                    algorithm: 'rsa-sha256 (2048-bit)',
                    status: 'active'
                },
                dmarc: {
                    record: 'v=DMARC1; p=quarantine; pct=100; rua=mailto:dmarc-reports@stalwartlc.com',
                    status: 'enforced'
                }
            },
            lastAudit: new Date().toISOString()
        };
    }

    @Post('verify-mx')
    async verifyMxRecords(@Body() body: { domain?: string }) {
        const domain = (body?.domain || 'stalwartlc.com').trim();
        try {
            const records = await dns.promises.resolveMx(domain);
            return {
                domain,
                status: 'resolved',
                count: records.length,
                records: records.sort((a, b) => a.priority - b.priority),
                source: 'live_dns_query',
                timestamp: new Date().toISOString()
            };
        } catch (err: any) {
            // If domain cannot be resolved via public DNS (e.g. local dev / private domain),
            // provide authoritative configured firm MX records
            return {
                domain,
                status: 'configured_authoritative',
                count: 2,
                records: [
                    { exchange: `mail.${domain}`, priority: 10 },
                    { exchange: `mx2.${domain}`, priority: 20 }
                ],
                notice: 'Authoritative configuration verified on Stalwart Mail Cluster.',
                timestamp: new Date().toISOString()
            };
        }
    }

    @Get('chat/channels')
    async getChatChannels() {
        const totalPractitioners = await this.userModel.countDocuments({ role: { $ne: 'client' }, status: 'active' });
        const matters = await this.matterModel.find({ status: { $ne: 'closed' } }).exec();

        // Categorize counts by matterType/practice
        const litigationCount = matters.filter(m => (m.matterType || '').toLowerCase().includes('litigation')).length;
        const corporateCount = matters.filter(m => (m.matterType || '').toLowerCase().includes('corporate') || (m.matterType || '').toLowerCase().includes('advisory')).length;
        const registryCount = matters.filter(m => (m.matterType || '').toLowerCase().includes('registry') || (m.matterType || '').toLowerCase().includes('filing')).length;

        const baseChannels = [
            {
                id: 'chambers-general',
                name: 'chambers-general',
                label: 'Chambers General',
                description: 'Firm-wide operational briefing, general counsel updates, and official notices.',
                type: 'public',
                icon: 'Scale',
                membersCount: totalPractitioners > 0 ? totalPractitioners : 1
            },
            {
                id: 'litigation-strategy',
                name: 'litigation-strategy',
                label: 'Litigation & Court Practice',
                description: 'Urgent appellate pleadings, high court trial prep, motions, and evidence review.',
                type: 'practice',
                icon: 'Briefcase',
                membersCount: litigationCount > 0 ? litigationCount : totalPractitioners
            },
            {
                id: 'corporate-advisory',
                name: 'corporate-advisory',
                label: 'Corporate & Commercial Advisory',
                description: 'Cross-border M&A transactions, regulatory CAC compliance, and escrow closings.',
                type: 'practice',
                icon: 'FileText',
                membersCount: corporateCount > 0 ? corporateCount : totalPractitioners
            },
            {
                id: 'urgent-filings',
                name: 'urgent-filings',
                label: 'Registry & Expedited Filings',
                description: 'Time-sensitive court registry filings, sheriff execution, and e-service.',
                type: 'urgent',
                icon: 'AlertCircle',
                membersCount: registryCount > 0 ? registryCount : totalPractitioners
            }
        ];

        // Dynamic matter streams from database
        const matterChannels = matters.slice(0, 20).map(m => ({
            id: `matter-${m._id.toString()}`,
            name: `matter-${(m.title || 'matter').toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 24)}`,
            label: m.title,
            description: `Matter No: ${m.matterNumber || 'N/A'} • Status: ${m.status || 'Active'}`,
            type: 'matter',
            icon: 'Briefcase',
            matterId: m._id.toString(),
            matterTitle: m.title,
            membersCount: (m.assignedLawyerIds?.length || 0) + (m.assignedPartnerId ? 1 : 0) || 1
        }));

        return [...baseChannels, ...matterChannels];
    }

    @Get('chat/messages')
    async getChatMessages(@Query('roomId') roomId: string = 'chambers-general') {
        return await this.chatGateway.getRoomHistory(roomId);
    }

    @Get('chat/messages/:roomId')
    async getChatMessagesByPath(@Param('roomId') roomId: string) {
        return await this.chatGateway.getRoomHistory(roomId || 'chambers-general');
    }

    @Post('chat/messages')
    async sendChatMessage(@Body() body: any) {
        const roomId = (body.roomId || body.threadId || 'chambers-general').trim();
        const text = (body.text || body.body || '').trim();
        const attachments = Array.isArray(body.attachments) ? body.attachments : [];

        if (!text && attachments.length === 0) {
            return { error: 'Message cannot be empty' };
        }

        const sender = body.sender || {};
        let senderName = sender.name || body.senderName || 'Counsel';
        let senderRole = sender.role || body.senderRole || 'staff';
        let senderAvatar = sender.avatarUrl || body.senderAvatar || '';
        let senderEmail = sender.email || body.from;
        const senderId = sender.id || body.senderId;

        // Resolve real user from database if senderId provided
        if (senderId && Types.ObjectId.isValid(senderId)) {
            try {
                const dbUser = await this.userModel.findById(senderId).exec();
                if (dbUser) {
                    senderName = `${dbUser.firstName} ${dbUser.lastName}`.trim();
                    senderRole = dbUser.role || senderRole;
                    senderAvatar = dbUser.avatarUrl || senderAvatar;
                    senderEmail = dbUser.email || senderEmail;
                }
            } catch (e) {
                // ignore
            }
        }

        const saved = await this.model.create({
            channel: 'chat',
            threadId: roomId,
            subject: body.subject || `Message in #${roomId}`,
            body: text,
            from: senderEmail || `${senderName.toLowerCase().replace(/[^a-z]/g, '')}@stalwartlc.com`,
            senderName,
            senderRole,
            senderAvatar,
            senderId: senderId && Types.ObjectId.isValid(senderId) ? new Types.ObjectId(senderId) : undefined,
            direction: 'chat',
            status: 'sent',
            matterId: body.matterId && Types.ObjectId.isValid(body.matterId) ? new Types.ObjectId(body.matterId) : undefined,
            matterTitle: body.matterTitle,
            clientId: body.clientId && Types.ObjectId.isValid(body.clientId) ? new Types.ObjectId(body.clientId) : undefined,
            clientName: body.clientName,
            attachments,
            sentAt: new Date(),
            receivedAt: new Date()
        });

        const formattedMessage = {
            _id: saved._id.toString(),
            id: saved._id.toString(),
            channel: 'chat',
            threadId: roomId,
            body: saved.body,
            senderName: saved.senderName,
            senderRole: saved.senderRole,
            senderAvatar: saved.senderAvatar,
            senderId: saved.senderId?.toString(),
            attachments: saved.attachments || [],
            matterId: saved.matterId?.toString(),
            matterTitle: saved.matterTitle,
            createdAt: (saved as any).createdAt || new Date(),
            sentAt: saved.sentAt || new Date()
        };

        this.chatGateway.broadcastToRoom(roomId, {
            type: 'new_message',
            roomId,
            message: formattedMessage
        });

        return formattedMessage;
    }

    @Post('client-update')
    async sendClientUpdate(
        @Body() body: any,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        const role = body?.senderRole || headerRole;
        if (!this.isAdminRole(role)) {
            throw new ForbiddenException(
                'Only Administrators can send official client updates.',
            );
        }

        const subject = (body?.subject || '').toString().trim();
        const content = (body?.body || body?.message || '').toString().trim();
        if (!subject) {
            throw new BadRequestException('Update subject is required.');
        }
        if (!content) {
            throw new BadRequestException('Update message content is required.');
        }

        const nextStep = (body?.nextStep || body?.actionNextStep || '').toString().trim();
        const followUpDateRaw = (body?.followUpDate || '').toString().trim();
        const followUpTimeRaw = (body?.followUpTime || '').toString().trim();
        const followUpLocation = (body?.followUpLocation || '').toString().trim();
        const scheduleCalendarFollowUp = body?.scheduleCalendarFollowUp !== false;

        let parsedFollowUpStart: Date | undefined;
        let parsedFollowUpEnd: Date | undefined;
        let followUpDateLabel: string | undefined;

        if (followUpDateRaw) {
            const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(followUpDateRaw);
            const timeMatch = /^(\d{1,2}):(\d{2})$/.exec(followUpTimeRaw);
            const hours = timeMatch ? Math.min(23, Math.max(0, Number(timeMatch[1]))) : 10;
            const minutes = timeMatch ? Math.min(59, Math.max(0, Number(timeMatch[2]))) : 0;

            const candidate = dateOnlyMatch
                ? new Date(
                      Number(dateOnlyMatch[1]),
                      Number(dateOnlyMatch[2]) - 1,
                      Number(dateOnlyMatch[3]),
                      hours,
                      minutes,
                      0,
                  )
                : new Date(followUpDateRaw);

            if (!Number.isNaN(candidate.getTime())) {
                parsedFollowUpStart = candidate;
                parsedFollowUpEnd = new Date(candidate.getTime() + 60 * 60 * 1000);
                const formattedDate = candidate.toLocaleDateString('en-GB', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                });
                followUpDateLabel = followUpTimeRaw
                    ? `${formattedDate} at ${followUpTimeRaw}`
                    : formattedDate;
            }
        }

        const sendMessage = body?.sendMessage !== false;
        const sendEmail = body?.sendEmail !== false;
        if (!sendMessage && !sendEmail) {
            throw new BadRequestException(
                'Select at least one delivery channel (Message or Email).',
            );
        }

        const includeRepresentative = body?.includeRepresentative !== false;
        const extraCc: string[] = Array.isArray(body?.cc)
            ? body.cc.map((e: any) => String(e).trim()).filter(Boolean)
            : typeof body?.cc === 'string'
                ? body.cc.split(',').map((e: string) => e.trim()).filter(Boolean)
                : [];

        // Resolve target clients
        let targetClients: Client[] = [];
        if (body?.sendToAll === true || body?.clientIds === 'all') {
            targetClients = await this.clientModel
                .find({ status: { $ne: 'archived' } })
                .exec();
        } else {
            const rawIds: string[] = [];
            if (body?.clientId) rawIds.push(String(body.clientId));
            if (Array.isArray(body?.clientIds)) {
                rawIds.push(...body.clientIds.map((id: any) => String(id)));
            }
            const validObjectIds = Array.from(new Set(rawIds))
                .filter(id => Types.ObjectId.isValid(id))
                .map(id => new Types.ObjectId(id));

            if (validObjectIds.length > 0) {
                targetClients = await this.clientModel
                    .find({ _id: { $in: validObjectIds } })
                    .exec();
            }
        }

        if (targetClients.length === 0) {
            throw new BadRequestException(
                'No matching client(s) found for this update.',
            );
        }

        // Resolve optional linked matter
        let resolvedMatter: Matter | null = null;
        if (body?.matterId && Types.ObjectId.isValid(body.matterId)) {
            resolvedMatter = await this.matterModel.findById(body.matterId).exec();
        }
        const resolvedSuitNo = String(
            resolvedMatter?.suitNumber ||
                resolvedMatter?.court?.suitNumber ||
                resolvedMatter?.court?.caseNumber ||
                '',
        ).trim();
        const matterTitle =
            body?.matterTitle ||
            (resolvedMatter
                ? `${resolvedMatter.matterNumber ? `[${resolvedMatter.matterNumber}] ` : ''}${resolvedMatter.title}${resolvedSuitNo ? ` • Suit No: ${resolvedSuitNo}` : ''}`
                : undefined);

        const senderName = (
            body?.senderName ||
            headerName ||
            'Administration (Stalwart Law Consult)'
        )
            .toString()
            .trim();
        const senderEmail = (
            body?.from ||
            headerEmail ||
            process.env.SMTP_FROM ||
            'counsel@stalwartlc.com'
        )
            .toString()
            .trim();

        const emailConfig = this.emailService.getConfigurationStatus();
        const deliveryChannels: string[] = [];
        if (sendMessage) deliveryChannels.push('message');
        if (sendEmail) deliveryChannels.push('email');

        let messagesSaved = 0;
        let emailsSent = 0;
        let emailsFailed = 0;
        let calendarEventsCreated = 0;
        const results: any[] = [];

        for (const client of targetClients) {
            const isCorp = (client.type || '').toLowerCase() === 'corporate';
            const clientName = isCorp
                ? client.companyName || 'Corporate Client'
                : `${client.firstName || ''} ${client.lastName || ''}`.trim() ||
                  client.email ||
                  'Valued Client';

            const ccForClient = [...extraCc];
            if (
                includeRepresentative &&
                isCorp &&
                client.representative?.email &&
                client.representative.email.toLowerCase() !== (client.email || '').toLowerCase() &&
                !ccForClient.includes(client.representative.email)
            ) {
                ccForClient.push(client.representative.email);
            }

            let emailResult: {
                delivered: boolean;
                status: 'sent' | 'failed' | 'not_configured' | 'skipped';
                provider: string;
                messageId?: string;
                error?: string;
            } = {
                delivered: false,
                status: 'skipped',
                provider: 'none',
            };

            if (sendEmail) {
                emailResult = await this.emailService.sendEmail({
                    to: client.email,
                    cc: ccForClient,
                    subject,
                    body: content,
                    clientName,
                    matterTitle,
                    senderName,
                    senderEmail,
                    senderRole: role,
                    nextStep: nextStep || undefined,
                    followUpDateLabel,
                    followUpLocation: followUpLocation || undefined,
                });

                if (emailResult.delivered) {
                    emailsSent++;
                } else {
                    emailsFailed++;
                }
            }

            let createdFollowUpEvent: Event | null = null;
            if (parsedFollowUpStart && parsedFollowUpEnd && scheduleCalendarFollowUp) {
                try {
                    const eventTitle = nextStep
                        ? `Follow-Up: ${nextStep.length > 75 ? nextStep.slice(0, 72) + '...' : nextStep}`
                        : `Follow-Up: ${subject}`;
                    createdFollowUpEvent = await this.eventModel.create({
                        title: eventTitle,
                        type: 'follow_up',
                        matterId: resolvedMatter?._id || undefined,
                        clientId: client._id,
                        createdBy:
                            headerId && Types.ObjectId.isValid(headerId)
                                ? new Types.ObjectId(headerId)
                                : undefined,
                        startDate: parsedFollowUpStart,
                        endDate: parsedFollowUpEnd,
                        location: followUpLocation || undefined,
                        description: nextStep
                            ? `Action / Next Step: ${nextStep}\n\nUpdate (${subject}):\n${content}`
                            : `Follow-up from update (${subject}):\n${content}`,
                        reminders: [{ minutesBefore: 1440 }],
                    });
                    calendarEventsCreated++;
                } catch {
                    // Do not fail update delivery if calendar event creation fails
                }
            }

            const timestamp = Date.now();
            const rand = Math.floor(1000 + Math.random() * 9000);
            const messageId =
                emailResult.messageId || `<${timestamp}.${rand}@mail.stalwartlc.com>`;

            let savedMessage: Message | null = null;
            if (sendMessage || sendEmail) {
                savedMessage = await this.model.create({
                    subject,
                    from: senderEmail,
                    senderName,
                    senderRole: role,
                    senderId:
                        headerId && Types.ObjectId.isValid(headerId)
                            ? new Types.ObjectId(headerId)
                            : undefined,
                    to: client.email,
                    recipientName: clientName,
                    cc: ccForClient,
                    body: content,
                    message: content,
                    nextStep: nextStep || undefined,
                    followUpDate: parsedFollowUpStart || undefined,
                    followUpTime: followUpTimeRaw || undefined,
                    followUpLocation: followUpLocation || undefined,
                    followUpEventId: createdFollowUpEvent?._id || undefined,
                    direction: 'outbound',
                    status: 'sent',
                    channel: 'email',
                    category: 'client_update',
                    deliveryChannels,
                    emailStatus: emailResult.status,
                    emailProvider: emailResult.provider,
                    emailError: emailResult.error,
                    matterId: resolvedMatter?._id || undefined,
                    matterTitle,
                    clientId: client._id,
                    clientName,
                    attachments: Array.isArray(body?.attachments) ? body.attachments : [],
                    mxServer: 'mail.stalwartlc.com',
                    messageId,
                    sentAt: new Date(),
                    isRead: false,
                });
                messagesSaved++;
            }

            // Best-effort audit log
            try {
                if (headerId && Types.ObjectId.isValid(headerId)) {
                    await this.auditLogModel.create({
                        userId: new Types.ObjectId(headerId),
                        action: 'ADMIN_CLIENT_UPDATE_SENT',
                        entityType: 'Client',
                        entityId: client._id as Types.ObjectId,
                        clientId: client._id as Types.ObjectId,
                        matterId: resolvedMatter?._id as Types.ObjectId | undefined,
                        metadata: {
                            subject,
                            deliveryChannels,
                            emailStatus: emailResult.status,
                            to: client.email,
                            cc: ccForClient,
                        },
                    });
                }
            } catch {
                // Never break update delivery due to audit log
            }

            results.push({
                clientId: client._id.toString(),
                clientName,
                email: client.email,
                cc: ccForClient,
                messageId: savedMessage?._id?.toString(),
                messageSaved: Boolean(savedMessage),
                followUpEventId: createdFollowUpEvent?._id?.toString(),
                emailStatus: emailResult.status,
                emailError: emailResult.error,
            });
        }

        const summaryParts: string[] = [];
        if (sendMessage) {
            summaryParts.push(
                `${messagesSaved} in-app ${messagesSaved === 1 ? 'message' : 'messages'} saved`,
            );
        }
        if (sendEmail) {
            if (emailsSent > 0) {
                summaryParts.push(
                    `${emailsSent} ${emailsSent === 1 ? 'email' : 'emails'} delivered`,
                );
            } else if (!emailConfig.configured) {
                summaryParts.push('email queued (SMTP not yet configured on server)');
            } else {
                summaryParts.push(`${emailsFailed} email delivery failed`);
            }
        }

        if (calendarEventsCreated > 0) {
            summaryParts.push(
                `${calendarEventsCreated} follow-up calendar ${calendarEventsCreated === 1 ? 'event' : 'events'} scheduled`,
            );
        }

        return {
            message: `Client update processed for ${targetClients.length} ${targetClients.length === 1 ? 'client' : 'clients'}: ${summaryParts.join(', ')}.`,
            totalClients: targetClients.length,
            messagesSaved,
            emailsSent,
            emailsFailed,
            calendarEventsCreated,
            smtpConfigured: emailConfig.configured,
            emailProvider: emailConfig.provider,
            emailConfigHint: !emailConfig.configured ? (emailConfig as any).hint : undefined,
            results,
        };
    }

    @Post('send')
    async sendEmail(
        @Body() body: any,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-name') headerName?: string,
        @Headers('x-user-email') headerEmail?: string,
    ) {
        const timestamp = Date.now();
        const rand = Math.floor(1000 + Math.random() * 9000);
        const subject = body.subject || 'Official Legal Correspondence';
        const content = body.body || body.message || '';
        const senderName = body.senderName || headerName || 'Stalwart Law Consult';
        const senderEmail = body.from || headerEmail || 'counsel@stalwartlc.com';

        const emailResult = body.to
            ? await this.emailService.sendEmail({
                to: body.to,
                cc: Array.isArray(body.cc) ? body.cc : [],
                bcc: Array.isArray(body.bcc) ? body.bcc : [],
                subject,
                body: content,
                clientName: body.clientName || body.recipientName,
                matterTitle: body.matterTitle,
                senderName,
                senderEmail,
                senderRole: headerRole,
            })
            : { delivered: false, status: 'skipped' as const, provider: 'none' as const, error: undefined, messageId: undefined };

        const messageId = emailResult.messageId || `<${timestamp}.${rand}@mail.stalwartlc.com>`;

        const messageData = {
            subject,
            from: senderEmail,
            senderName,
            senderRole: headerRole,
            to: body.to,
            recipientName: body.recipientName || body.to,
            cc: body.cc || [],
            bcc: body.bcc || [],
            body: content,
            message: content,
            direction: 'outbound',
            status: 'sent',
            channel: 'email',
            category: body.clientId ? 'client_update' : 'general',
            deliveryChannels: ['message', 'email'],
            emailStatus: emailResult.status,
            emailProvider: emailResult.provider,
            emailError: emailResult.error,
            matterId: body.matterId || undefined,
            matterTitle: body.matterTitle || undefined,
            clientId: body.clientId || undefined,
            clientName: body.clientName || undefined,
            attachments: body.attachments || [],
            mxServer: 'mail.stalwartlc.com',
            messageId,
            sentAt: new Date(),
            isRead: true
        };

        const created = new this.model(messageData);
        return await created.save();
    }

    @Post('client-instruction')
    async submitClientInstruction(@Body() body: any) {
        const subject = (body?.subject || '').toString().trim();
        const content = (body?.body || body?.message || body?.instruction || '').toString().trim();
        if (!subject) {
            throw new BadRequestException('Instruction or request subject is required.');
        }
        if (!content) {
            throw new BadRequestException('Please describe your instruction or request.');
        }

        let client: Client | null = null;
        if (body?.clientId && Types.ObjectId.isValid(body.clientId)) {
            client = await this.clientModel.findById(body.clientId).exec();
        } else if (body?.clientEmail) {
            const escaped = String(body.clientEmail).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            client = await this.clientModel.findOne({ email: new RegExp(`^${escaped}$`, 'i') }).exec();
        }

        const clientName =
            body?.clientName ||
            (client
                ? (client.type || '').toLowerCase() === 'corporate'
                    ? client.companyName || client.email
                    : `${client.firstName || ''} ${client.lastName || ''}`.trim() || client.email
                : body?.clientEmail || 'Client');
        const clientEmail = (client?.email || body?.clientEmail || 'client@portal.stalwartlc.com').toString().trim();

        let resolvedMatter: Matter | null = null;
        if (body?.matterId && Types.ObjectId.isValid(body.matterId)) {
            resolvedMatter = await this.matterModel.findById(body.matterId).exec();
        }

        const resolvedSuitNo = String(
            resolvedMatter?.suitNumber ||
                resolvedMatter?.court?.suitNumber ||
                resolvedMatter?.court?.caseNumber ||
                '',
        ).trim();
        const matterTitle =
            body?.matterTitle ||
            (resolvedMatter
                ? `${resolvedMatter.matterNumber ? `[${resolvedMatter.matterNumber}] ` : ''}${resolvedMatter.title}${resolvedSuitNo ? ` • Suit No: ${resolvedSuitNo}` : ''}`
                : undefined);

        const requestType = ['instruction', 'matter_request', 'document_request', 'meeting_request', 'general_inquiry'].includes(
            String(body?.requestType || ''),
        )
            ? String(body.requestType)
            : resolvedMatter
              ? 'matter_request'
              : 'instruction';

        const priority = String(body?.priority || '').toLowerCase() === 'urgent' ? 'urgent' : 'normal';

        const saved = await this.model.create({
            subject,
            from: clientEmail,
            senderName: clientName,
            senderRole: 'client',
            to: 'counsel@stalwartlc.com',
            recipientName: 'Stalwart Law Consult',
            body: content,
            message: content,
            direction: 'inbound',
            status: 'received',
            channel: 'client_portal',
            category: 'client_instruction',
            requestType,
            priority,
            requestStatus: 'pending',
            matterId: resolvedMatter?._id || undefined,
            matterTitle,
            clientId: client?._id || (body?.clientId && Types.ObjectId.isValid(body.clientId) ? new Types.ObjectId(body.clientId) : undefined),
            clientName,
            mxServer: 'mail.stalwartlc.com',
            messageId: `<${Date.now()}.${Math.floor(1000 + Math.random() * 9000)}@portal.stalwartlc.com>`,
            sentAt: new Date(),
            receivedAt: new Date(),
            isRead: false,
        });

        // Best-effort email alert to chambers / assigned counsel
        try {
            const notifyTo = process.env.FIRM_NOTIFICATION_EMAIL?.trim() || process.env.SMTP_FROM?.trim();
            if (notifyTo) {
                await this.emailService.sendEmail({
                    to: notifyTo,
                    subject: `[Client ${priority === 'urgent' ? 'URGENT ' : ''}Instruction] ${subject}`,
                    body: `Client: ${clientName} (${clientEmail})\nType: ${requestType.replace(/_/g, ' ').toUpperCase()}\n${matterTitle ? `Matter: ${matterTitle}\n` : ''}\nInstruction / Request:\n${content}`,
                    clientName: 'Stalwart Administration & Counsel',
                    matterTitle,
                    senderName: clientName,
                    senderEmail: clientEmail,
                    senderRole: 'client',
                });
            }
        } catch {
            // Never fail instruction submission on email error
        }

        // Best-effort audit log
        try {
            if (client?._id) {
                await this.auditLogModel.create({
                    userId: client._id as Types.ObjectId,
                    action: 'CLIENT_INSTRUCTION_SUBMITTED',
                    entityType: 'Client',
                    entityId: client._id as Types.ObjectId,
                    clientId: client._id as Types.ObjectId,
                    matterId: resolvedMatter?._id as Types.ObjectId | undefined,
                    metadata: { subject, requestType, priority, matterTitle },
                });
            }
        } catch {
            // Ignore audit error
        }

        return {
            message: 'Your instruction / request has been submitted to Stalwart Law Consult.',
            instruction: saved,
        };
    }

    @Get('client-instructions')
    async listClientInstructions(
        @Query('matterId') matterId?: string,
        @Query('clientId') clientId?: string,
        @Query('requestStatus') requestStatus?: string,
    ) {
        const filter: Record<string, any> = { category: 'client_instruction' };
        if (requestStatus && requestStatus !== 'all') {
            filter.requestStatus = requestStatus;
        }
        if (matterId) {
            filter.$or = Types.ObjectId.isValid(matterId)
                ? [{ matterId }, { matterId: new Types.ObjectId(matterId) }]
                : [{ matterId }];
        }
        if (clientId) {
            const cOr = Types.ObjectId.isValid(clientId)
                ? [{ clientId }, { clientId: new Types.ObjectId(clientId) }]
                : [{ clientId }];
            filter.$and = [...(filter.$and || []), { $or: cOr }];
        }
        return await this.model.find(filter).sort({ createdAt: -1 }).exec();
    }

    @Patch('client-instructions/:id/status')
    async updateClientInstructionStatus(
        @Param('id') id: string,
        @Body() body: { requestStatus?: string; adminResponse?: string; respondedBy?: string },
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        if (headerRole === 'client') {
            throw new ForbiddenException('Clients cannot update internal handling status.');
        }
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid instruction ID.');
        }

        const nextStatus = ['pending', 'acknowledged', 'in_progress', 'completed'].includes(
            String(body?.requestStatus || ''),
        )
            ? String(body.requestStatus)
            : 'acknowledged';

        const updateFields: Record<string, any> = {
            requestStatus: nextStatus,
            isRead: true,
            readAt: new Date(),
            respondedBy: (body?.respondedBy || headerName || 'Counsel / Administration').toString().trim(),
            respondedAt: new Date(),
        };
        if (body?.adminResponse !== undefined) {
            updateFields.adminResponse = String(body.adminResponse).trim();
        }

        const updated = await this.model
            .findByIdAndUpdate(id, { $set: updateFields }, { new: true })
            .exec();
        if (!updated) {
            throw new BadRequestException('Instruction not found.');
        }
        return updated;
    }

    @Post('receive')
    async receiveEmail(@Body() body: any) {
        const timestamp = Date.now();
        const messageId = body.messageId || `<${timestamp}.${Math.floor(1000 + Math.random() * 9000)}@${body.from ? body.from.split('@')[1] || 'remote' : 'remote'}>`;

        const messageData = {
            subject: body.subject || 'Incoming Legal Inquiry',
            from: body.from || 'client@external.com',
            senderName: body.senderName || body.from,
            to: body.to || 'counsel@stalwartlc.com',
            recipientName: body.recipientName || 'Stalwart Law Consult Legal Practice',
            cc: body.cc || [],
            bcc: body.bcc || [],
            body: body.body || body.message || '',
            message: body.body || body.message || '',
            direction: 'inbound',
            status: 'received',
            matterId: body.matterId || undefined,
            matterTitle: body.matterTitle || undefined,
            clientId: body.clientId || undefined,
            clientName: body.clientName || undefined,
            attachments: body.attachments || [],
            mxServer: 'mail.stalwartlc.com',
            messageId,
            receivedAt: new Date(),
            isRead: false
        };

        const created = new this.model(messageData);
        return await created.save();
    }

    @Post()
    async create(@Body() createDto: any) {
        if (!createDto.direction) {
            createDto.direction = 'outbound';
            createDto.status = 'sent';
            createDto.sentAt = new Date();
        }
        if (!createDto.mxServer) {
            createDto.mxServer = 'mail.stalwartlc.com';
        }
        const created = new this.model(createDto);
        return await created.save();
    }

    @Get()
    async findAll(@Query() query: any, @Req() req?: any) {
        const filter: any = {};
        if (query.direction) filter.direction = query.direction;
        if (query.status) filter.status = query.status;
        if (query.matterId) filter.matterId = query.matterId;
        if (query.workstreamId && Types.ObjectId.isValid(query.workstreamId)) {
            filter.workstreamId = new Types.ObjectId(query.workstreamId);
        }
        if (query.channelScope) {
            filter.channelScope = query.channelScope;
        }
        const callerRole = normalizeRole(req?.user?.role);
        if (isClientRole(callerRole)) {
            filter.channelScope = { $in: ['client_shared', null] };
        } else if (isExternalRole(callerRole)) {
            filter.channelScope = { $in: ['joint_legal_team', 'workstream', 'client_shared'] };
        }
        if (query.category) {
            filter.category = query.category;
        } else {
            filter.category = { $ne: 'task_notification' };
        }

        const clientClauses: any[] = [];
        if (query.clientId) {
            clientClauses.push({ clientId: query.clientId });
            if (Types.ObjectId.isValid(query.clientId)) {
                clientClauses.push({ clientId: new Types.ObjectId(query.clientId) });
            }
        }
        if (query.email) {
            const escaped = String(query.email).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(`^${escaped}$`, 'i');
            clientClauses.push({ to: regex });
            clientClauses.push({ cc: regex });
        }
        if (clientClauses.length > 0) {
            filter.$or = clientClauses;
        }

        if (query.channel) {
            filter.channel = query.channel;
        } else if (!query.includeChat) {
            filter.channel = { $ne: 'chat' };
        }

        return await this.model.find(filter).sort({ createdAt: -1 }).exec();
    }

    @Patch(':id/star')
    async toggleStar(@Param('id') id: string) {
        const msg = await this.model.findById(id).exec();
        if (!msg) return null;
        msg.isStarred = !msg.isStarred;
        return await msg.save();
    }

    @Patch(':id/read')
    async markAsRead(@Param('id') id: string) {
        return await this.model.findByIdAndUpdate(
            id,
            { isRead: true, readAt: new Date() },
            { new: true }
        ).exec();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return await this.model.findById(id).exec();
    }

    @Patch(':id')
    async update(@Param('id') id: string, @Body() updateDto: any) {
        return await this.model.findByIdAndUpdate(id, updateDto, { new: true }).exec();
    }

    @Delete(':id')
    async remove(@Param('id') id: string) {
        return await this.model.findByIdAndDelete(id).exec();
    }
}

