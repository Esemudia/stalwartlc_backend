"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GovernanceModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const statutory_register_schema_1 = require("./schemas/statutory-register.schema");
const corporate_event_schema_1 = require("./schemas/corporate-event.schema");
const board_meeting_schema_1 = require("./schemas/board-meeting.schema");
const governance_controller_1 = require("./governance.controller");
const obligations_module_1 = require("../obligations/obligations.module");
const approvals_module_1 = require("../approvals/approvals.module");
const task_schema_1 = require("../tasks/schemas/task.schema");
const entity_schema_1 = require("../entities/schemas/entity.schema");
let GovernanceModule = class GovernanceModule {
};
exports.GovernanceModule = GovernanceModule;
exports.GovernanceModule = GovernanceModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: statutory_register_schema_1.StatutoryRegister.name, schema: statutory_register_schema_1.StatutoryRegisterSchema },
                { name: corporate_event_schema_1.CorporateEvent.name, schema: corporate_event_schema_1.CorporateEventSchema },
                { name: board_meeting_schema_1.BoardMeeting.name, schema: board_meeting_schema_1.BoardMeetingSchema },
                { name: task_schema_1.Task.name, schema: task_schema_1.TaskSchema },
                { name: entity_schema_1.Entity.name, schema: entity_schema_1.EntitySchema },
            ]),
            obligations_module_1.ObligationsModule,
            approvals_module_1.ApprovalsModule,
        ],
        controllers: [governance_controller_1.GovernanceController],
        exports: [mongoose_1.MongooseModule],
    })
], GovernanceModule);
//# sourceMappingURL=governance.module.js.map