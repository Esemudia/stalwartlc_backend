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
var ObligationsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ObligationsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const schedule_1 = require("@nestjs/schedule");
const mongoose_2 = require("mongoose");
const obligation_schema_1 = require("./schemas/obligation.schema");
const regulator_schema_1 = require("./schemas/regulator.schema");
const obligation_rule_schema_1 = require("./schemas/obligation-rule.schema");
const notification_service_1 = require("../notifications/notification.service");
let ObligationsService = ObligationsService_1 = class ObligationsService {
    obligationModel;
    regulatorModel;
    ruleModel;
    notificationService;
    logger = new common_1.Logger(ObligationsService_1.name);
    constructor(obligationModel, regulatorModel, ruleModel, notificationService) {
        this.obligationModel = obligationModel;
        this.regulatorModel = regulatorModel;
        this.ruleModel = ruleModel;
        this.notificationService = notificationService;
    }
    async onModuleInit() {
        try {
            const count = await this.regulatorModel.countDocuments().exec();
            if (count === 0) {
                const cac = await this.regulatorModel.create({
                    name: 'Corporate Affairs Commission (CAC)',
                    jurisdiction: 'Nigeria',
                    sector: 'Corporate Registry',
                });
                const firs = await this.regulatorModel.create({
                    name: 'Federal Inland Revenue Service (FIRS)',
                    jurisdiction: 'Nigeria',
                    sector: 'Taxation',
                });
                const nuprc = await this.regulatorModel.create({
                    name: 'NUPRC',
                    jurisdiction: 'Nigeria',
                    sector: 'Upstream Petroleum',
                });
                await this.ruleModel.create([
                    {
                        title: 'CAC Annual Return Filing (CAMA 2020)',
                        regulatorId: cac._id,
                        jurisdiction: 'Nigeria',
                        ruleType: 'fye_relative',
                        frequencyMonths: 12,
                        leadDays: 42,
                        reminderSchedule: [90, 60, 30, 14, 7, 1],
                    },
                    {
                        title: 'FIRS Companies Income Tax (CIT) Return',
                        regulatorId: firs._id,
                        jurisdiction: 'Nigeria',
                        ruleType: 'fye_relative',
                        frequencyMonths: 12,
                        leadDays: 180,
                        reminderSchedule: [90, 60, 30, 14, 7, 1],
                    },
                    {
                        title: 'NUPRC Licence / Permit Renewal Application',
                        regulatorId: nuprc._id,
                        jurisdiction: 'Nigeria',
                        ruleType: 'recurring',
                        frequencyMonths: 12,
                        leadDays: 90,
                        reminderSchedule: [90, 60, 30, 14, 7, 1],
                    },
                ]);
            }
        }
        catch (err) {
            this.logger.warn(`Regulator seed skipped: ${err?.message || err}`);
        }
    }
    async createObligation(dto) {
        const legalDeadline = new Date(dto.legalDeadline);
        if (Number.isNaN(legalDeadline.getTime())) {
            throw new common_1.BadRequestException('Valid legalDeadline is required.');
        }
        const internalDeadline = dto.internalDeadline
            ? new Date(dto.internalDeadline)
            : new Date(legalDeadline.getTime() - 14 * 24 * 60 * 60 * 1000);
        return this.obligationModel.create({
            ...dto,
            entityId: new mongoose_2.Types.ObjectId(dto.entityId),
            clientId: dto.clientId && mongoose_2.Types.ObjectId.isValid(dto.clientId) ? new mongoose_2.Types.ObjectId(dto.clientId) : undefined,
            engagementId: dto.engagementId && mongoose_2.Types.ObjectId.isValid(dto.engagementId) ? new mongoose_2.Types.ObjectId(dto.engagementId) : undefined,
            legalDeadline,
            internalDeadline,
            originalDeadline: dto.originalDeadline ? new Date(dto.originalDeadline) : legalDeadline,
        });
    }
    async extendObligation(id, newDeadlineRaw, reason, approvedBy) {
        const ob = await this.obligationModel.findById(id).exec();
        if (!ob)
            throw new common_1.NotFoundException('Obligation not found.');
        const nextDate = new Date(newDeadlineRaw);
        if (Number.isNaN(nextDate.getTime())) {
            throw new common_1.BadRequestException('Invalid newDeadline.');
        }
        if (!ob.originalDeadline) {
            ob.originalDeadline = ob.legalDeadline;
        }
        ob.extensionHistory.push({
            previousDeadline: ob.legalDeadline,
            newDeadline: nextDate,
            reason: reason || 'Official extension granted',
            approvedBy: approvedBy || 'Administrator',
            extendedAt: new Date(),
        });
        ob.legalDeadline = nextDate;
        ob.internalDeadline = new Date(nextDate.getTime() - 7 * 24 * 60 * 60 * 1000);
        ob.status = 'extended';
        return ob.save();
    }
    async closeWithEvidence(id, evidenceDocIds, closureNotes, overrideWithoutEvidence = false) {
        const ob = await this.obligationModel.findById(id).exec();
        if (!ob)
            throw new common_1.NotFoundException('Obligation not found.');
        const cleanDocs = (evidenceDocIds || []).map((x) => String(x).trim()).filter(Boolean);
        if (cleanDocs.length === 0 && !overrideWithoutEvidence) {
            throw new common_1.BadRequestException('Evidence-gated closure: attach at least one supporting evidence document ID to close this obligation.');
        }
        ob.evidenceDocIds = Array.from(new Set([...(ob.evidenceDocIds || []), ...cleanDocs]));
        ob.closureNotes = closureNotes;
        ob.status = 'completed';
        ob.completedAt = new Date();
        return ob.save();
    }
    async runDailyReminderSweep() {
        const active = await this.obligationModel
            .find({ status: { $in: ['upcoming', 'due_soon', 'extended', 'overdue'] } })
            .exec();
        const now = Date.now();
        const milestones = [90, 60, 30, 14, 7, 1];
        for (const ob of active) {
            const daysLeft = Math.ceil((new Date(ob.legalDeadline).getTime() - now) / (1000 * 60 * 60 * 24));
            if (daysLeft < 0 && ob.status !== 'overdue') {
                ob.status = 'overdue';
                await ob.save();
            }
            else if (daysLeft >= 0 && daysLeft <= 14 && ob.status === 'upcoming') {
                ob.status = 'due_soon';
                await ob.save();
            }
            const hit = milestones.find((m) => daysLeft <= m && (ob.lastReminderDays === undefined || m < ob.lastReminderDays));
            if (hit !== undefined && ob.ownerId) {
                ob.lastReminderDays = hit;
                await ob.save();
                await this.notificationService.dispatch({
                    recipientId: String(ob.ownerId),
                    type: 'obligation_reminder',
                    title: `Compliance Reminder (${daysLeft}d): ${ob.title}`,
                    message: `Legal deadline is ${new Date(ob.legalDeadline).toLocaleDateString('en-GB')}.`,
                    entityType: 'Obligation',
                    entityId: String(ob._id),
                    channels: ['portal', 'email', 'whatsapp'],
                });
            }
        }
    }
};
exports.ObligationsService = ObligationsService;
__decorate([
    (0, schedule_1.Cron)(schedule_1.CronExpression.EVERY_DAY_AT_8AM),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ObligationsService.prototype, "runDailyReminderSweep", null);
exports.ObligationsService = ObligationsService = ObligationsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(obligation_schema_1.Obligation.name)),
    __param(1, (0, mongoose_1.InjectModel)(regulator_schema_1.Regulator.name)),
    __param(2, (0, mongoose_1.InjectModel)(obligation_rule_schema_1.ObligationRule.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        notification_service_1.NotificationService])
], ObligationsService);
//# sourceMappingURL=obligations.service.js.map