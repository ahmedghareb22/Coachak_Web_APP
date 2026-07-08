import { Strategy } from 'passport-jwt';
import { SessionService } from '../session.service';
import type { AccessTokenPayload } from '../token.service';
declare const JwtStrategy_base: new (...args: [opt: import("passport-jwt").StrategyOptionsWithRequest] | [opt: import("passport-jwt").StrategyOptionsWithoutRequest]) => Strategy & {
    validate(...args: any[]): unknown;
};
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly sessionService;
    constructor(sessionService: SessionService);
    validate(payload: AccessTokenPayload): Promise<{
        id: string;
        role: string;
        sessionId: string;
    }>;
}
export {};
