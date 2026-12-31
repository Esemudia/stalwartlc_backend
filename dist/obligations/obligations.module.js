"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ObligationsModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const obligation_schema_1 = require("./schemas/obligation.schema");
const regulator_schema_1 = require("./schemas/regulator.schema");
const obligation_rule_schema_1 = require("./schemas/obligation-rule.schema");
const regulatory_correspondence_schema_1 = require("./schemas/regulatory-correspondence.schema");
const task_schema_1 = require("../tasks/schemas/task.schema");
const entity_schema_1 = require("../entities/schemas/entity.schema");
const obligations_service_1 = require("./obligations.service");
const obligations_controller_1 = require("./obligations.controller");
const notifications_module_1 = require("../notifications/notifications.module");
let ObligationsModule = class ObligationsModule {
};
exports.ObligationsModule = ObligationsModule;
exports.ObligationsModule = ObligationsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: obligation_schema_1.Obligation.name, schema: obligation_schema_1.ObligationSchema },
                { name: regulator_schema_1.Regulator.name, schema: regulator_schema_1.RegulatorSchema },
                { name: obligation_rule_schema_1.ObligationRule.name, schema: obligation_rule_schema_1.ObligationRuleSchema },
                { name: regulatory_correspondence_schema_1.RegulatoryCorrespondence.name, schema: regulatory_correspondence_schema_1.RegulatoryCorrespondenceSchema },
                { name: task_schema_1.Task.name, schema: task_schema_1.TaskSchema },
                { name: entity_schema_1.Entity.name, schema: entity_schema_1.EntitySchema },
            ]),
            notifications_module_1.NotificationsModule,
        ],
        providers: [obligations_service_1.ObligationsService],
        controllers: [obligations_controller_1.ObligationsController],
        exports: [mongoose_1.MongooseModule, obligations_service_1.ObligationsService],
    })
], ObligationsModule);
//# sourceMappingURL=obligations.module.js.map