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
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntelligenceController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const regulatory_update_schema_1 = require("./schemas/regulatory-update.schema");
const obligation_rule_schema_1 = require("../obligations/schemas/obligation-rule.schema");
const obligation_schema_1 = require("../obligations/schemas/obligation.schema");
const request_context_1 = require("../auth/request-context");
let IntelligenceController = class IntelligenceController {
    updateModel;
    ruleModel;
    obligationModel;
    constructor(updateModel, ruleModel, obligationModel) {
        this.updateModel = updateModel;
        this.ruleModel = ruleModel;
        this.obligationModel = obligationModel;
    }
    async listUpdates() {
        return this.updateModel
            .find()
            .populate('impactedEntityIds', 'name')
            .sort({ createdAt: -1 })
            .exec();
    }
    async createUpdate(dto, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can log regulatory updates.');
        }
        return this.updateModel.create({
            ...dto,
            impactedEntityIds: (dto.impactedEntityIds || [])
                .filter((id) => mongoose_2.Types.ObjectId.isValid(id))
                .map((id) => new mongoose_2.Types.ObjectId(id)),
        });
    }
    async verifyAndActivate(id, body, req) {
        if (!(0, request_context_1.isAdminRole)(req?.user?.role) && req?.user?.role !== 'lawyer') {
            throw new common_1.ForbiddenException('Only firm counsel or administrators can verify regulatory rules.');
        }
        const upd = await this.updateModel.findById(id).exec();
        if (!upd)
            throw new common_1.NotFoundException('Regulatory update not found.');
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
        upd.activatedRuleId = rule._id;
        await upd.save();
        return { update: upd, rule };
    }
    getIntegrationsStatus() {
        return {
            calendarIcsFeed: { enabled: true, endpoint: '/api/v1/intelligence/calendar.ics' },
            whatsappWebhook: { enabled: Boolean(process.env.WHATSAPP_WEBHOOK_URL) },
            smsWebhook: { enabled: Boolean(process.env.SMS_WEBHOOK_URL) },
            eSignatureProvider: { enabled: Boolean(process.env.ESIGN_API_KEY) },
            paymentGateway: { enabled: Boolean(process.env.PAYMENT_GATEWAY_KEY) },
        };
    }
    async exportIcsFeed(req, res) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        const filter = { status: { $ne: 'completed' } };
        if ((0, request_context_1.isClientRole)(role) && authUser?.clientId) {
            filter.clientId = new mongoose_2.Types.ObjectId(authUser.clientId);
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
};
exports.IntelligenceController = IntelligenceController;
__decorate([
    (0, common_1.Get)('updates'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], IntelligenceController.prototype, "listUpdates", null);
__decorate([
    (0, common_1.Post)('updates'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], IntelligenceController.prototype, "createUpdate", null);
__decorate([
    (0, common_1.Post)('updates/:id/verify-and-activate'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], IntelligenceController.prototype, "verifyAndActivate", null);
__decorate([
    (0, common_1.Get)('integrations/status'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], IntelligenceController.prototype, "getIntegrationsStatus", null);
__decorate([
    (0, common_1.Get)('calendar.ics'),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], IntelligenceController.prototype, "exportIcsFeed", null);
exports.IntelligenceController = IntelligenceController = __decorate([
    (0, common_1.Controller)('api/v1/intelligence'),
    __param(0, (0, mongoose_1.InjectModel)(regulatory_update_schema_1.RegulatoryUpdate.name)),
    __param(1, (0, mongoose_1.InjectModel)(obligation_rule_schema_1.ObligationRule.name)),
    __param(2, (0, mongoose_1.InjectModel)(obligation_schema_1.Obligation.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], IntelligenceController);
//# sourceMappingURL=intelligence.controller.js.map