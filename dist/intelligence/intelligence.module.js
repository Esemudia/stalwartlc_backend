"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntelligenceModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const regulatory_update_schema_1 = require("./schemas/regulatory-update.schema");
const intelligence_controller_1 = require("./intelligence.controller");
const obligation_rule_schema_1 = require("../obligations/schemas/obligation-rule.schema");
const obligation_schema_1 = require("../obligations/schemas/obligation.schema");
let IntelligenceModule = class IntelligenceModule {
};
exports.IntelligenceModule = IntelligenceModule;
exports.IntelligenceModule = IntelligenceModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: regulatory_update_schema_1.RegulatoryUpdate.name, schema: regulatory_update_schema_1.RegulatoryUpdateSchema },
                { name: obligation_rule_schema_1.ObligationRule.name, schema: obligation_rule_schema_1.ObligationRuleSchema },
                { name: obligation_schema_1.Obligation.name, schema: obligation_schema_1.ObligationSchema },
            ]),
        ],
        controllers: [intelligence_controller_1.IntelligenceController],
        exports: [mongoose_1.MongooseModule],
    })
], IntelligenceModule);
//# sourceMappingURL=intelligence.module.js.map