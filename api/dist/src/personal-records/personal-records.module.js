"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PersonalRecordsModule = void 0;
const common_1 = require("@nestjs/common");
const workouts_module_1 = require("../workouts/workouts.module");
const personal_records_controller_1 = require("./personal-records.controller");
let PersonalRecordsModule = class PersonalRecordsModule {
};
exports.PersonalRecordsModule = PersonalRecordsModule;
exports.PersonalRecordsModule = PersonalRecordsModule = __decorate([
    (0, common_1.Module)({
        imports: [workouts_module_1.WorkoutsModule],
        controllers: [personal_records_controller_1.PersonalRecordsController],
    })
], PersonalRecordsModule);
//# sourceMappingURL=personal-records.module.js.map