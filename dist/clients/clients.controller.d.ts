import { Model } from 'mongoose';
import { Client } from './schemas/client.schema';
import { EmailService } from '../communications/email.service';
import { AuthService } from '../auth/auth.service';
export declare class ClientsController {
    private clientModel;
    private readonly emailService;
    private readonly authService;
    private readonly logger;
    constructor(clientModel: Model<Client>, emailService: EmailService, authService: AuthService);
    private sanitizeClient;
    private hashResetCode;
    private isAdminRole;
    private findClientByEmailInsensitive;
    private normalizeAddress;
    create(createClientDto: any, req: any): Promise<any>;
    findAll(req: any): Promise<any[]>;
    loginClient(credentials: {
        email: string;
        password?: string;
        clientNumber?: string;
    }): Promise<any>;
    forgotPassword(body: {
        email?: string;
    }): Promise<{
        success: boolean;
        message: string;
        emailStatus?: undefined;
        expiresInMinutes?: undefined;
    } | {
        success: boolean;
        emailStatus: "sent" | "failed" | "not_configured";
        expiresInMinutes: number;
        message: string;
    }>;
    resetPassword(body: {
        email?: string;
        code?: string;
        newPassword?: string;
    }): Promise<{
        success: boolean;
        message: string;
    }>;
    changePassword(id: string, body: {
        currentPassword?: string;
        newPassword?: string;
    }, headerRole?: string, req?: any): Promise<{
        success: boolean;
        message: string;
        passwordUpdatedAt: Date;
        hasPassword: boolean;
    }>;
    findOne(id: string, req: any): Promise<any>;
    update(id: string, updateClientDto: any, req: any): Promise<any>;
    archive(id: string, req: any): Promise<any>;
    remove(id: string, req: any): Promise<{
        success: boolean;
        message: string;
        id: string;
    }>;
}
