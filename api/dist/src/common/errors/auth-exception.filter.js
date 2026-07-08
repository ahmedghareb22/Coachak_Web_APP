"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthExceptionFilter = void 0;
const common_1 = require("@nestjs/common");
const auth_error_1 = require("./auth-error");
const STATUS_MAP = {
    EMAIL_TAKEN: common_1.HttpStatus.CONFLICT,
    INVALID_CREDENTIALS: common_1.HttpStatus.UNAUTHORIZED,
    EMAIL_NOT_VERIFIED: common_1.HttpStatus.FORBIDDEN,
    UNAUTHORIZED: common_1.HttpStatus.UNAUTHORIZED,
    FORBIDDEN: common_1.HttpStatus.FORBIDDEN,
    INVALID_TOKEN: common_1.HttpStatus.BAD_REQUEST,
    TOKEN_EXPIRED: common_1.HttpStatus.BAD_REQUEST,
    TOKEN_CONSUMED: common_1.HttpStatus.BAD_REQUEST,
    RATE_LIMITED: common_1.HttpStatus.TOO_MANY_REQUESTS,
    VALIDATION_ERROR: common_1.HttpStatus.UNPROCESSABLE_ENTITY,
    OAUTH_FAILED: common_1.HttpStatus.BAD_REQUEST,
    NOT_FOUND: common_1.HttpStatus.NOT_FOUND,
};
let AuthExceptionFilter = class AuthExceptionFilter {
    catch(exception, host) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse();
        const status = STATUS_MAP[exception.code] ?? common_1.HttpStatus.INTERNAL_SERVER_ERROR;
        response.status(status).json({
            success: false,
            error: {
                code: exception.code,
                message: exception.message,
            },
        });
    }
};
exports.AuthExceptionFilter = AuthExceptionFilter;
exports.AuthExceptionFilter = AuthExceptionFilter = __decorate([
    (0, common_1.Catch)(auth_error_1.AuthError)
], AuthExceptionFilter);
//# sourceMappingURL=auth-exception.filter.js.map