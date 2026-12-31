"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntitiesModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const entity_schema_1 = require("./schemas/entity.schema");
const entities_controller_1 = require("./entities.controller");
const entities_service_1 = require("./entities.service");
const client_schema_1 = require("../clients/schemas/client.schema");
const matter_schema_1 = require("../matters/schemas/matter.schema");
let EntitiesModule = class EntitiesModule {
};
exports.EntitiesModule = EntitiesModule;
exports.EntitiesModule = EntitiesModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: entity_schema_1.Entity.name, schema: entity_schema_1.EntitySchema },
                { name: client_schema_1.Client.name, schema: client_schema_1.ClientSchema },
                { name: matter_schema_1.Matter.name, schema: matter_schema_1.MatterSchema },
            ]),
        ],
        controllers: [entities_controller_1.EntitiesController],
        providers: [entities_service_1.EntitiesService],
        exports: [mongoose_1.MongooseModule, entities_service_1.EntitiesService],
    })
], EntitiesModule);
//# sourceMappingURL=entities.module.js.map