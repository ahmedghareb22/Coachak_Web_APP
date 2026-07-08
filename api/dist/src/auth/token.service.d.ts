import { JwtService } from '@nestjs/jwt';
export type AccessTokenPayload = {
    sub: string;
    role: string;
    sid: string;
    type: 'access';
};
export declare class TokenService {
    private readonly jwtService;
    constructor(jwtService: JwtService);
    signAccessToken(payload: {
        sub: string;
        role: string;
        sid: string;
    }): string;
    verifyAccessToken(token: string): AccessTokenPayload;
}
