import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Req,
  Res,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Response } from 'express';
import { RegulatoryUpdate } from './schemas/regulatory-update.schema';
import { ObligationRule } from '../obligations/schemas/obligation-rule.schema';
import { Obligation } from '../obligations/schemas/obligation.schema';
import { isAdminRole, isClientRole, isExternalRole, normalizeRole } from '../auth/request-context';

@Controller('api/v1/intelligence')
export class IntelligenceController {
  constructor(
    @InjectModel(RegulatoryUpdate.name) private updateModel: Model<RegulatoryUpdate>,
    @InjectModel(ObligationRule.name) private ruleModel: Model<ObligationRule>,
    @InjectModel(Obligation.name) private obligationModel: Model<Obligation>,
  ) {}

  @Get('updates')
  async listUpdates() {
    return this.updateModel
      .find()
      .populate('impactedEntityIds', 'name')
      .sort({ createdAt: -1 })
      .exec();
  }

  @Post('updates')
  async createUpdate(@Body() dto: any, @Req() req: any) {
    const role = normalizeRole(req?.user?.role);
    if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
      throw new ForbiddenException('Only firm counsel or administrators can log regulatory updates.');
    }
    return this.updateModel.create({
      ...dto,
      impactedEntityIds: (dto.impactedEntityIds || [])
        .filter((id: string) => Types.ObjectId.isValid(id))
        .map((id: string) => new Types.ObjectId(id)),
    });
  }

  @Post('updates/:id/verify-and-activate')
  async verifyAndActivate(
    @Param('id') id: string,
    @Body() body: { ruleType?: string; leadDays?: number },
    @Req() req: any,
  ) {
    if (!isAdminRole(req?.user?.role) && req?.user?.role !== 'lawyer') {
      throw new ForbiddenException('Only firm counsel or administrators can verify regulatory rules.');
    }
    const upd = await this.updateModel.findById(id).exec();
    if (!upd) throw new NotFoundException('Regulatory update not found.');

    const rule = await this.ruleModel.create({
      title: upd.title,
      jurisdiction: upd.jurisdiction,
      ruleType: body?.ruleType || 'event_driven',
      leadDays: Number(body?.leadDays) || 30,
      description: upd.summary,
      active: true,
    });

    upd.verificationStatus = 'rule_activated';
    upd.verifiedBy = req?.user?.email;
    upd.verifiedAt = new Date();
    upd.activatedRuleId = rule._id as Types.ObjectId;
    await upd.save();

    return { update: upd, rule };
  }

  @Get('integrations/status')
  getIntegrationsStatus() {
    return {
      calendarIcsFeed: { enabled: true, endpoint: '/api/v1/intelligence/calendar.ics' },
      whatsappWebhook: { enabled: Boolean(process.env.WHATSAPP_WEBHOOK_URL) },
      smsWebhook: { enabled: Boolean(process.env.SMS_WEBHOOK_URL) },
      eSignatureProvider: { enabled: Boolean(process.env.ESIGN_API_KEY) },
      paymentGateway: { enabled: Boolean(process.env.PAYMENT_GATEWAY_KEY) },
    };
  }

  @Get('calendar.ics')
  async exportIcsFeed(@Req() req: any, @Res() res: Response) {
    const authUser = req?.user;
    const role = normalizeRole(authUser?.role);
    const filter: any = { status: { $ne: 'completed' } };
    if (isClientRole(role) && authUser?.clientId) {
      filter.clientId = new Types.ObjectId(authUser.clientId);
    }

    const obligations = await this.obligationModel.find(filter).limit(100).exec();
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Stalwart Law Consult//Legal Ops Calendar//EN',
    ];
    for (const ob of obligations) {
      const dt = new Date(ob.legalDeadline).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
      lines.push('BEGIN:VEVENT');
      lines.push(`UID:ob-${ob._id}@stalwartlc.com`);
      lines.push(`DTSTAMP:${dt}`);
      lines.push(`DTSTART:${dt}`);
      lines.push(`SUMMARY:${ob.title.replace(/[\r\n]/g, ' ')}`);
      lines.push('END:VEVENT');
    }
    lines.push('END:VCALENDAR');

    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="stalwart-obligations.ics"');
    return res.send(lines.join('\r\n'));
  }
}
