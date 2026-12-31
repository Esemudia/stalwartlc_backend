"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RiskModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const risk_item_schema_1 = require("./schemas/risk-item.schema");
const risk_controller_1 = require("./risk.controller");
const entity_schema_1 = require("../entities/schemas/entity.schema");
const obligation_schema_1 = require("../obligations/schemas/obligation.schema");
const licence_permit_schema_1 = require("../licences/schemas/licence-permit.schema");
const contract_schema_1 = require("../contracts/schemas/contract.schema");
const matter_schema_1 = require("../matters/schemas/matter.schema");
let RiskModule = class RiskModule {
};
exports.RiskModule = RiskModule;
exports.RiskModule = RiskModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: risk_item_schema_1.RiskItem.name, schema: risk_item_schema_1.RiskItemSchema },
                { name: entity_schema_1.Entity.name, schema: entity_schema_1.EntitySchema },
                { name: obligation_schema_1.Obligation.name, schema: obligation_schema_1.ObligationSchema },
                { name: licence_permit_schema_1.LicencePermit.name, schema: licence_permit_schema_1.LicencePermitSchema },
                { name: contract_schema_1.Contract.name, schema: contract_schema_1.ContractSchema },
                { name: matter_schema_1.Matter.name, schema: matter_schema_1.MatterSchema },
            ]),
        ],
        controllers: [risk_controller_1.RiskController],
        exports: [mongoose_1.MongooseModule],
    })
], RiskModule);
//# sourceMappingURL=risk.module.js.map