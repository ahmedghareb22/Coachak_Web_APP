"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthModule = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const passport_1 = require("@nestjs/passport");
const env_1 = require("../config/env");
const auth_controller_1 = require("./auth.controller");
const auth_service_1 = require("./auth.service");
const password_service_1 = require("./password.service");
const session_service_1 = require("./session.service");
const token_service_1 = require("./token.service");
const jwt_strategy_1 = require("./strategies/jwt.strategy");
const google_strategy_1 = require("./strategies/google.strategy");
const googleProviders = env_1.env.GOOGLE_CLIENT_ID ? [google_strategy_1.GoogleStrategy] : [];
let AuthModule = class AuthModule {
};
exports.AuthModule = AuthModule;
exports.AuthModule = AuthModule = __decorate([
    (0, common_1.Module)({
        imports: [
            passport_1.PassportModule.register({ defaultStrategy: 'jwt' }),
            jwt_1.JwtModule.register({
                secret: env_1.env.JWT_ACCESS_SECRET,
                signOptions: { expiresIn: env_1.env.JWT_ACCESS_TTL },
            }),
        ],
        controllers: [auth_controller_1.AuthController],
        providers: [
            password_service_1.PasswordService,
            token_service_1.TokenService,
            session_service_1.SessionService,
            auth_service_1.AuthService,
            jwt_strategy_1.JwtStrategy,
            ...googleProviders,
        ],
        exports: [auth_service_1.AuthService, session_service_1.SessionService, token_service_1.TokenService],
    })
], AuthModule);
//# sourceMappingURL=auth.module.js.map