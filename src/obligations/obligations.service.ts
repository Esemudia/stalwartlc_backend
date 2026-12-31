import { BadRequestException, Injectable, Logger, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Model, Types } from 'mongoose';
import { Obligation } from './schemas/obligation.schema';
import { Regulator } from './schemas/regulator.schema';
import { ObligationRule } from './schemas/obligation-rule.schema';
import { RegulatoryCorrespondence } from './schemas/regulatory-correspondence.schema';
import { Task } from '../tasks/schemas/task.schema';
import { Entity } from '../entities/schemas/entity.schema';
import { NotificationService } from '../notifications/notification.service';

@Injectable()
export class ObligationsService implements OnModuleInit {
  private readonly logger = new Logger(ObligationsService.name);

  constructor(
    @InjectModel(Obligation.name) private readonly obligationModel: Model<Obligation>,
    @InjectModel(Regulator.name) private readonly regulatorModel: Model<Regulator>,
    @InjectModel(ObligationRule.name) private readonly ruleModel: Model<ObligationRule>,
    @InjectModel(RegulatoryCorrespondence.name)
    private readonly correspondenceModel: Model<RegulatoryCorrespondence>,
    @InjectModel(Task.name) private readonly taskModel: Model<Task>,
    @InjectModel(Entity.name) private readonly entityModel: Model<Entity>,
    private readonly notificationService: NotificationService,
  ) {}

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
    } catch (err: any) {
      this.logger.warn(`Regulator seed skipped: ${err?.message || err}`);
    }
  }

  async createObligation(dto: any): Promise<Obligation> {
    const legalDeadline = new Date(dto.legalDeadline);
    if (Number.isNaN(legalDeadline.getTime())) {
      throw new BadRequestException('Valid legalDeadline is required.');
    }
    const internalDeadline = dto.internalDeadline
      ? new Date(dto.internalDeadline)
      : new Date(legalDeadline.getTime() - 14 * 24 * 60 * 60 * 1000);

    return this.obligationModel.create({
      ...dto,
      entityId: new Types.ObjectId(dto.entityId),
      clientId: dto.clientId && Types.ObjectId.isValid(dto.clientId) ? new Types.ObjectId(dto.clientId) : undefined,
      engagementId: dto.engagementId && Types.ObjectId.isValid(dto.engagementId) ? new Types.ObjectId(dto.engagementId) : undefined,
      legalDeadline,
      internalDeadline,
      originalDeadline: dto.originalDeadline ? new Date(dto.originalDeadline) : legalDeadline,
    });
  }

  async extendObligation(id: string, newDeadlineRaw: string, reason: string, approvedBy: string) {
    const ob = await this.obligationModel.findById(id).exec();
    if (!ob) throw new NotFoundException('Obligation not found.');
    const nextDate = new Date(newDeadlineRaw);
    if (Number.isNaN(nextDate.getTime())) {
      throw new BadRequestException('Invalid newDeadline.');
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

  async closeWithEvidence(
    id: string,
    evidenceDocIds: string[],
    closureNotes?: string,
    overrideWithoutEvidence = false,
  ) {
    const ob = await this.obligationModel.findById(id).exec();
    if (!ob) throw new NotFoundException('Obligation not found.');

    const cleanDocs = (evidenceDocIds || []).map((x) => String(x).trim()).filter(Boolean);
    if (cleanDocs.length === 0 && !overrideWithoutEvidence) {
      throw new BadRequestException(
        'Evidence-gated closure: attach at least one supporting evidence document ID to close this obligation.',
      );
    }

    ob.evidenceDocIds = Array.from(new Set([...(ob.evidenceDocIds || []), ...cleanDocs]));
    ob.closureNotes = closureNotes;
    ob.status = 'completed';
    ob.workflowStage = 'completed';
    ob.lastVerification = new Date();
    ob.completedAt = new Date();
    await ob.save();

    // Auto-generate next-cycle obligation when linked to a recurring/fye rule or frequency
    let monthsToAdd = 0;
    let holidayRule = 'next_business_day';
    let nextRuleVersion = ob.ruleVersion || 1;
    if (ob.ruleId) {
      const rule = await this.ruleModel.findById(ob.ruleId).exec();
      if (rule && rule.active && (rule.ruleType === 'recurring' || rule.ruleType === 'fye_relative')) {
        monthsToAdd = Number(rule.frequencyMonths) || 12;
        holidayRule = rule.holidayRule || 'next_business_day';
        nextRuleVersion = rule.version || 1;
      }
    } else if (ob.frequency) {
      const f = ob.frequency.toLowerCase();
      if (f.includes('month')) monthsToAdd = 1;
      else if (f.includes('quarter')) monthsToAdd = 3;
      else if (f.includes('semi') || f.includes('6')) monthsToAdd = 6;
      else if (f.includes('annual') || f.includes('year')) monthsToAdd = 12;
    }

    if (monthsToAdd > 0) {
      const nextLegal = new Date(ob.legalDeadline);
      nextLegal.setMonth(nextLegal.getMonth() + monthsToAdd);
      if (holidayRule === 'next_business_day') {
        while (nextLegal.getDay() === 0 || nextLegal.getDay() === 6) {
          nextLegal.setDate(nextLegal.getDate() + 1);
        }
      }
      await this.createObligation({
        entityId: String(ob.entityId),
        clientId: ob.clientId ? String(ob.clientId) : undefined,
        engagementId: ob.engagementId ? String(ob.engagementId) : undefined,
        sourceType: ob.sourceType,
        sourceId: ob.sourceId,
        regulatorId: ob.regulatorId,
        ruleId: ob.ruleId,
        title: ob.title,
        description: ob.description,
        clause: ob.clause,
        frequency: ob.frequency,
        riskRating: ob.riskRating,
        ruleVersion: nextRuleVersion,
        legalDeadline: nextLegal,
        ownerId: ob.ownerId,
        supervisorId: ob.supervisorId,
      });
    }

    return ob;
  }

  async advanceWorkflow(
    id: string,
    workflowStage: string,
    actorEmail: string,
    filingDetails?: any,
  ) {
    const ob = await this.obligationModel.findById(id).exec();
    if (!ob) throw new NotFoundException('Obligation not found.');
    ob.workflowStage = workflowStage;
    if (filingDetails) {
      ob.filingDetails = { ...(ob.filingDetails || {}), ...filingDetails };
    }
    if (workflowStage === 'verification') {
      ob.lastVerification = new Date();
    }
    // Submission does NOT automatically mark compliance as completed
    if (workflowStage === 'completed') {
      throw new BadRequestException('Use evidence-gated closure (/close) to mark an obligation completed.');
    }
    if (workflowStage === 'returned_for_correction' && ob.ownerId) {
      await this.notificationService.dispatch({
        recipientId: String(ob.ownerId),
        type: 'obligation_returned',
        title: `Obligation Returned for Correction: ${ob.title}`,
        message: `Returned by ${actorEmail}. Please review and update.`,
        entityType: 'Obligation',
        entityId: String(ob._id),
        channels: ['portal', 'email'],
      });
    }
    return ob.save();
  }

  async recordCorrespondence(dto: any, actorId?: string) {
    const ent = Types.ObjectId.isValid(dto.entityId)
      ? await this.entityModel.findById(dto.entityId).select('clientId').exec()
      : null;

    const corr = await this.correspondenceModel.create({
      ...dto,
      entityId: new Types.ObjectId(dto.entityId),
      clientId: ent?.clientId,
      regulatorId:
        dto.regulatorId && Types.ObjectId.isValid(dto.regulatorId)
          ? new Types.ObjectId(dto.regulatorId)
          : undefined,
      receivedDate: dto.receivedDate ? new Date(dto.receivedDate) : new Date(),
      responseDeadline: dto.responseDeadline ? new Date(dto.responseDeadline) : undefined,
    });

    if (corr.responseDeadline) {
      const ob = await this.createObligation({
        entityId: String(corr.entityId),
        clientId: corr.clientId ? String(corr.clientId) : undefined,
        sourceType: 'regulatory_notice',
        sourceId: corr._id,
        regulatorId: corr.regulatorId ? String(corr.regulatorId) : undefined,
        title: `[Regulatory Notice Response] ${corr.subject}`,
        description: corr.remediationCommitment || `Response to ${corr.correspondenceType} (${corr.referenceNumber || 'N/A'})`,
        legalDeadline: corr.responseDeadline,
        ownerId: actorId,
      });

      const task = await this.taskModel.create({
        title: `Respond to Regulatory ${corr.correspondenceType}: ${corr.subject}`,
        description: `Response deadline: ${corr.responseDeadline.toDateString()}`,
        dueDate: corr.responseDeadline,
        priority: 'high',
        status: 'pending',
        assignedTo: actorId && Types.ObjectId.isValid(actorId) ? new Types.ObjectId(actorId) : undefined,
      });

      corr.generatedObligationId = ob._id as Types.ObjectId;
      corr.generatedTaskId = task._id as Types.ObjectId;
      await corr.save();
    }

    return corr;
  }

  @Cron(CronExpression.EVERY_DAY_AT_8AM)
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
        if (ob.supervisorId) {
          ob.escalationHistory = [
            ...(ob.escalationHistory || []),
            {
              escalatedAt: new Date(),
              escalatedTo: String(ob.supervisorId),
              reason: 'Legal deadline overdue',
              daysOverdue: Math.abs(daysLeft),
            },
          ];
          await this.notificationService.dispatch({
            recipientId: String(ob.supervisorId),
            type: 'obligation_escalation',
            title: `ESCALATION (Overdue ${Math.abs(daysLeft)}d): ${ob.title}`,
            message: `Legal deadline passed on ${new Date(ob.legalDeadline).toLocaleDateString('en-GB')}.`,
            entityType: 'Obligation',
            entityId: String(ob._id),
            channels: ['portal', 'email', 'whatsapp'],
          });
        }
        await ob.save();
      } else if (daysLeft >= 0 && daysLeft <= 14 && ob.status === 'upcoming') {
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
}
