import { Model, Types } from 'mongoose';
import { ExternalOrganisation } from './schemas/external-organisation.schema';
import { ExternalInvitation } from './schemas/external-invitation.schema';
import { User } from '../users/schemas/user.schema';
import { Matter } from '../matters/schemas/matter.schema';
import { AuditLog } from '../audit/schemas/auditlog.schema';
import { EmailService } from '../communications/email.service';
import { AuthService } from '../auth/auth.service';
export declare class ExternalOrganisationsController {
    private orgModel;
    private inviteModel;
    private userModel;
    private matterModel;
    private auditLogModel;
    private emailService;
    private authService;
    private readonly logger;
    constructor(orgModel: Model<ExternalOrganisation>, inviteModel: Model<ExternalInvitation>, userModel: Model<User>, matterModel: Model<Matter>, auditLogModel: Model<AuditLog>, emailService: EmailService, authService: AuthService);
    private hashToken;
    findAll(req: any): Promise<(import("mongoose").Document<unknown, {}, ExternalOrganisation, {}, import("mongoose").DefaultSchemaOptions> & ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    create(dto: any, req: any): Promise<import("mongoose").Document<unknown, {}, ExternalOrganisation, {}, import("mongoose").DefaultSchemaOptions> & ExternalOrganisation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    listInvitations(req: any): Promise<(import("mongoose").Document<unknown, {}, ExternalInvitation, {}, import("mongoose").DefaultSchemaOptions> & ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    })[]>;
    createInvitation(orgId: string, dto: {
        email: string;
        firstName?: string;
        lastName?: string;
        role?: 'external_partner' | 'external_adviser' | 'auditor';
        assignedMatterIds?: string[];
        inviteExpiryHours?: number;
        accessExpiresAt?: string;
    }, req: any): Promise<{
        invitation: import("mongoose").Document<unknown, {}, ExternalInvitation, {}, import("mongoose").DefaultSchemaOptions> & ExternalInvitation & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
        inviteToken: string;
        inviteUrl: string;
        emailStatus: "sent" | "failed" | "not_configured";
    }>;
    acceptInvitation(body: {
        token: string;
        password: string;
        firstName?: string;
        lastName?: string;
    }): Promise<{
        access_token: string;
        user: {
            id: any;
            name: any;
            firstName: any;
            lastName: any;
            email: any;
            role: string;
            avatarUrl: any;
            phone: any;
            title: any;
            department: any;
            barNumber: any;
            bio: any;
            twoFactorEnabled: boolean;
            organisationId: string | undefined;
            accessExpiresAt: any;
        };
    } | {
        mfaRequired: boolean;
        mfaToken: string;
        method: any;
        emailStatus: "sent" | "failed" | "not_configured";
    }>;
    revokeInvitation(id: string, req: any): Promise<import("mongoose").Document<unknown, {}, ExternalInvitation, {}, import("mongoose").DefaultSchemaOptions> & ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    nominateTeamMember(dto: {
        email: string;
        firstName?: string;
        lastName?: string;
        role?: 'external_partner' | 'external_adviser';
        assignedMatterIds?: string[];
        assignedWorkstreamIds?: string[];
    }, req: any): Promise<import("mongoose").Document<unknown, {}, ExternalInvitation, {}, import("mongoose").DefaultSchemaOptions> & ExternalInvitation & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    approveNomination(id: string, req: any): Promise<{
        invitation: import("mongoose").Document<unknown, {}, ExternalInvitation, {}, import("mongoose").DefaultSchemaOptions> & ExternalInvitation & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
        inviteUrl: string;
    }>;
    offboardOrganisation(id: string, req: any): Promise<{
        organisation: import("mongoose").Document<unknown, {}, ExternalOrganisation, {}, import("mongoose").DefaultSchemaOptions> & ExternalOrganisation & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
        revokedUsers: number;
    }>;
}
