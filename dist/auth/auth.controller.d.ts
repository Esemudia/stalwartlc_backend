import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    login(loginDto: LoginDto): Promise<{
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
    verifyMfa(body: {
        mfaToken: string;
        code: string;
    }): Promise<any>;
    toggleMfa(req: any, body: {
        enabled: boolean;
    }): Promise<{
        twoFactorEnabled: boolean;
        mfaMethod: string;
    }>;
    me(req: any): Promise<{
        accountType: string;
        profile: (import("mongoose").Document<unknown, {}, import("../clients/schemas/client.schema").Client, {}, import("mongoose").DefaultSchemaOptions> & import("../clients/schemas/client.schema").Client & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        }) | null;
        authUser: import("./request-context").AuthenticatedUser;
    } | {
        accountType: "user" | "external";
        profile: (import("mongoose").Document<unknown, {}, import("../users/schemas/user.schema").User, {}, import("mongoose").DefaultSchemaOptions> & import("../users/schemas/user.schema").User & Required<{
            _id: import("mongoose").Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        }) | null;
        authUser: import("./request-context").AuthenticatedUser;
    }>;
}
