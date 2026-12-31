"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var EmailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmailService = void 0;
const common_1 = require("@nestjs/common");
const nodemailer = require("nodemailer");
let EmailService = EmailService_1 = class EmailService {
    logger = new common_1.Logger(EmailService_1.name);
    getConfigurationStatus() {
        const smtpHost = process.env.SMTP_HOST?.trim();
        const smtpUser = process.env.SMTP_USER?.trim();
        const smtpPass = process.env.SMTP_PASS?.trim();
        const resendKey = process.env.RESEND_API_KEY?.trim();
        if (smtpHost && smtpUser && smtpPass) {
            return {
                configured: true,
                provider: 'smtp',
                host: smtpHost,
                port: Number(process.env.SMTP_PORT || 587),
                from: process.env.SMTP_FROM?.trim() || smtpUser,
            };
        }
        if (resendKey) {
            return {
                configured: true,
                provider: 'resend',
                from: process.env.SMTP_FROM?.trim() || 'Stalwart Law Consult <updates@stalwartlc.com>',
            };
        }
        return {
            configured: false,
            provider: 'none',
            from: process.env.SMTP_FROM?.trim() || 'counsel@stalwartlc.com',
            hint: 'Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS (and optionally SMTP_FROM) or RESEND_API_KEY in backend/.env to enable live email delivery.',
        };
    }
    escapeHtml(text) {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }
    buildHtmlTemplate(params) {
        const greeting = params.clientName ? `Dear ${this.escapeHtml(params.clientName)},` : 'Dear Client,';
        const formattedBody = this.escapeHtml(params.body || '').replace(/\r?\n/g, '<br />');
        const senderName = this.escapeHtml(params.senderName || 'Administration — Stalwart Law Consult');
        const senderRole = params.senderRole
            ? this.escapeHtml(params.senderRole.replace(/_/g, ' ').toUpperCase())
            : 'ADMINISTRATION';
        const matterBadge = params.matterTitle
            ? `<div style="margin:0 0 18px 0;padding:10px 14px;background:#f4f6fa;border-left:3px solid #D5AA6D;border-radius:4px;font-size:12px;color:#1e293b;"><strong>Matter Reference:</strong> ${this.escapeHtml(params.matterTitle)}</div>`
            : '';
        const nextStepSection = params.nextStep || params.followUpDateLabel
            ? `<div style="margin:0 0 22px 0;padding:14px 16px;background:#fffbeb;border:1px solid #f59e0b;border-left:4px solid #D5AA6D;border-radius:6px;font-size:13px;color:#1e293b;">
            <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#92400e;margin-bottom:6px;">Action / Next Step &amp; Follow-Up</div>
            ${params.nextStep ? `<div style="margin-bottom:${params.followUpDateLabel ? '8px' : '0'};line-height:1.55;"><strong>Next Step:</strong> ${this.escapeHtml(params.nextStep).replace(/\r?\n/g, '<br />')}</div>` : ''}
            ${params.followUpDateLabel ? `<div style="font-size:12px;color:#0B1E3B;"><strong>Follow-Up Calendar Date:</strong> ${this.escapeHtml(params.followUpDateLabel)}${params.followUpLocation ? ` &bull; ${this.escapeHtml(params.followUpLocation)}` : ''}</div>` : ''}
          </div>`
            : '';
        return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:0;background-color:#f5f6f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1f2937;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:28px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:8px;overflow:hidden;border:1px solid #e5e7eb;">
          <tr>
            <td style="background:#0B1E3B;padding:24px 28px;border-bottom:3px solid #D5AA6D;">
              <div style="font-size:18px;font-weight:700;letter-spacing:0.08em;color:#ffffff;">STALWART LAW CONSULT</div>
              <div style="font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#D5AA6D;margin-top:4px;">Official Client Update</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h2 style="margin:0 0 16px 0;font-size:18px;color:#0B1E3B;line-height:1.35;">${this.escapeHtml(params.subject)}</h2>
              ${matterBadge}
              <p style="margin:0 0 14px 0;font-size:14px;line-height:1.6;color:#334155;">${greeting}</p>
              <div style="font-size:14px;line-height:1.7;color:#1f2937;margin:0 0 24px 0;">${formattedBody}</div>
              ${nextStepSection}
              <div style="padding-top:16px;border-top:1px solid #e5e7eb;font-size:13px;color:#334155;">
                <div style="font-weight:600;color:#0B1E3B;">${senderName}</div>
                <div style="font-size:11px;color:#64748b;margin-top:2px;">${senderRole} • Stalwart Law Consult</div>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background:#f8fafc;padding:16px 28px;border-top:1px solid #e5e7eb;font-size:11px;color:#64748b;line-height:1.5;">
              This update has also been posted to your Stalwart Law Consult Client Portal messages.
              Confidentiality Notice: This email and any attachments are privileged and intended solely for the named recipient.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
    }
    async sendEmail(params) {
        const config = this.getConfigurationStatus();
        const toList = Array.isArray(params.to) ? params.to.filter(Boolean) : [params.to].filter(Boolean);
        const ccList = (params.cc || []).filter(Boolean);
        const bccList = (params.bcc || []).filter(Boolean);
        if (toList.length === 0) {
            return {
                delivered: false,
                status: 'failed',
                provider: config.provider,
                error: 'Recipient email address is missing.',
            };
        }
        const html = this.buildHtmlTemplate(params);
        const nextStepText = params.nextStep || params.followUpDateLabel
            ? `\n\n--- Action / Next Step ---\n${params.nextStep ? `Next Step: ${params.nextStep}\n` : ''}${params.followUpDateLabel ? `Follow-Up Date: ${params.followUpDateLabel}${params.followUpLocation ? ` (${params.followUpLocation})` : ''}\n` : ''}`
            : '';
        const text = `${params.clientName ? `Dear ${params.clientName},\n\n` : ''}${params.matterTitle ? `Matter: ${params.matterTitle}\n\n` : ''}${params.body}${nextStepText}\n\n--\n${params.senderName || 'Administration'}\nStalwart Law Consult`;
        if (config.provider === 'smtp') {
            try {
                const port = Number(process.env.SMTP_PORT || 587);
                const secure = process.env.SMTP_SECURE === 'true' ||
                    process.env.SMTP_SECURE === '1' ||
                    port === 465;
                const transporter = nodemailer.createTransport({
                    host: process.env.SMTP_HOST,
                    port,
                    secure,
                    auth: {
                        user: process.env.SMTP_USER,
                        pass: process.env.SMTP_PASS,
                    },
                });
                const fromDisplay = process.env.SMTP_FROM?.trim() ||
                    `"${params.senderName || 'Stalwart Law Consult'}" <${process.env.SMTP_USER}>`;
                const info = await transporter.sendMail({
                    from: fromDisplay,
                    to: toList.join(', '),
                    ...(ccList.length > 0 ? { cc: ccList.join(', ') } : {}),
                    ...(bccList.length > 0 ? { bcc: bccList.join(', ') } : {}),
                    ...(params.senderEmail ? { replyTo: params.senderEmail } : {}),
                    subject: params.subject,
                    text,
                    html,
                });
                this.logger.log(`Email sent via SMTP to ${toList.join(', ')} (messageId=${info.messageId})`);
                return {
                    delivered: true,
                    status: 'sent',
                    provider: 'smtp',
                    messageId: info.messageId,
                };
            }
            catch (err) {
                const msg = err?.message || 'SMTP delivery failed';
                this.logger.error(`SMTP send failed for ${toList.join(', ')}: ${msg}`);
                return {
                    delivered: false,
                    status: 'failed',
                    provider: 'smtp',
                    error: msg,
                };
            }
        }
        if (config.provider === 'resend') {
            try {
                const res = await fetch('https://api.resend.com/emails', {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        from: config.from,
                        to: toList,
                        ...(ccList.length > 0 ? { cc: ccList } : {}),
                        ...(bccList.length > 0 ? { bcc: bccList } : {}),
                        ...(params.senderEmail ? { reply_to: params.senderEmail } : {}),
                        subject: params.subject,
                        html,
                        text,
                    }),
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok) {
                    throw new Error(data?.message || data?.error || `Resend HTTP ${res.status}`);
                }
                return {
                    delivered: true,
                    status: 'sent',
                    provider: 'resend',
                    messageId: data?.id,
                };
            }
            catch (err) {
                const msg = err?.message || 'Resend delivery failed';
                this.logger.error(`Resend send failed for ${toList.join(', ')}: ${msg}`);
                return {
                    delivered: false,
                    status: 'failed',
                    provider: 'resend',
                    error: msg,
                };
            }
        }
        this.logger.warn(`Email not sent to ${toList.join(', ')}: SMTP_HOST/SMTP_USER/SMTP_PASS (or RESEND_API_KEY) not configured.`);
        return {
            delivered: false,
            status: 'not_configured',
            provider: 'none',
            error: 'Email transport is not configured on the server yet (set SMTP_HOST, SMTP_USER, SMTP_PASS in backend/.env).',
        };
    }
};
exports.EmailService = EmailService;
exports.EmailService = EmailService = EmailService_1 = __decorate([
    (0, common_1.Injectable)()
], EmailService);
//# sourceMappingURL=email.service.js.map