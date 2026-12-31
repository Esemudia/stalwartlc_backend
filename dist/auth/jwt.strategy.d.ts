import { Strategy } from 'passport-jwt';
import { Model } from 'mongoose';
import { User } from '../users/schemas/user.schema';
import { Client } from '../clients/schemas/client.schema';
import { AuthenticatedUser } from './request-context';
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    private userModel;
    private clientModel;
    constructor(userModel: Model<User>, clientModel: Model<Client>);
    validate(payload: any): Promise<AuthenticatedUser>;
}
export {};
