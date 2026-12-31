import { JwtService } from '@nestjs/jwt';
import { Model } from 'mongoose';
import { UsersService } from '../users/users.service';
import { User } from '../users/schemas/user.schema';
import { Client } from '../clients/schemas/client.schema';
import { EmailService } from '../communications/email.service';
import { AuthenticatedUser } from './request-context';
export declare class AuthService {
    private usersService;
    private jwtService;
    private emailService;
    private userModel;
    private clientModel;
    private readonly logger;
    constructor(usersService: UsersService, jwtService: JwtService, emailService: EmailService, userModel: Model<User>, clientModel: Model<Client>);
    private hashOtp;
    validateUser(email: string, pass: string): Promise<any>;
    private buildUserSessionResponse;
    login(user: any): Promise<{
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
    issueClientToken(client: any): Promise<string>;
    issueClientMfaChallenge(client: any): Promise<{
        mfaRequired: boolean;
        mfaToken: string;
        method: any;
        emailStatus: "sent" | "failed" | "not_configured";
    }>;
    verifyMfaOtp(mfaToken: string, code: string): Promise<any>;
    toggleMfa(authUser: AuthenticatedUser, enabled: boolean): Promise<{
        twoFactorEnabled: boolean;
        mfaMethod: string;
    }>;
    getProfile(authUser: AuthenticatedUser): Promise<{
        accountType: string;
        profile: (import("mongoose").Document<unknown, {}, Client, {}, import("mongoose").DefaultSchemaOptions> & Client & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        }) | null;
        authUser: AuthenticatedUser;
    } | {
        accountType: "user" | "external";
        profile: (import("mongoose").Document<unknown, {}, User, {}, import("mongoose").DefaultSchemaOptions> & User & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        }) | null;
        authUser: AuthenticatedUser;
    }>;
}
