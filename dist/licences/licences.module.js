"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LicencesModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const licence_permit_schema_1 = require("./schemas/licence-permit.schema");
const licences_controller_1 = require("./licences.controller");
const entity_schema_1 = require("../entities/schemas/entity.schema");
const obligations_module_1 = require("../obligations/obligations.module");
let LicencesModule = class LicencesModule {
};
exports.LicencesModule = LicencesModule;
exports.LicencesModule = LicencesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: licence_permit_schema_1.LicencePermit.name, schema: licence_permit_schema_1.LicencePermitSchema },
                { name: entity_schema_1.Entity.name, schema: entity_schema_1.EntitySchema },
            ]),
            obligations_module_1.ObligationsModule,
        ],
        controllers: [licences_controller_1.LicencesController],
        exports: [mongoose_1.MongooseModule],
    })
], LicencesModule);
//# sourceMappingURL=licences.module.js.map