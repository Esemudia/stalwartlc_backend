export interface SendClientEmailParams {
    to: string | string[];
    cc?: string[];
    bcc?: string[];
    subject: string;
    body: string;
    clientName?: string;
    matterTitle?: string;
    senderName?: string;
    senderEmail?: string;
    senderRole?: string;
    nextStep?: string;
    followUpDateLabel?: string;
    followUpLocation?: string;
}
export interface EmailDeliveryResult {
    delivered: boolean;
    status: 'sent' | 'failed' | 'not_configured';
    provider: 'smtp' | 'resend' | 'none';
    messageId?: string;
    error?: string;
}
export declare class EmailService {
    private readonly logger;
    getConfigurationStatus(): {
        configured: boolean;
        provider: "smtp";
        host: string;
        port: number;
        from: string;
        hint?: undefined;
    } | {
        configured: boolean;
        provider: "resend";
        from: string;
        host?: undefined;
        port?: undefined;
        hint?: undefined;
    } | {
        configured: boolean;
        provider: "none";
        from: string;
        hint: string;
        host?: undefined;
        port?: undefined;
    };
    private escapeHtml;
    private buildHtmlTemplate;
    sendEmail(params: SendClientEmailParams): Promise<EmailDeliveryResult>;
}
