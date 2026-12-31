"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var EntitiesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntitiesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const entity_schema_1 = require("./schemas/entity.schema");
const client_schema_1 = require("../clients/schemas/client.schema");
const matter_schema_1 = require("../matters/schemas/matter.schema");
let EntitiesService = EntitiesService_1 = class EntitiesService {
    entityModel;
    clientModel;
    matterModel;
    logger = new common_1.Logger(EntitiesService_1.name);
    constructor(entityModel, clientModel, matterModel) {
        this.entityModel = entityModel;
        this.clientModel = clientModel;
        this.matterModel = matterModel;
    }
    async onModuleInit() {
        try {
            await this.migrateDefaults();
        }
        catch (err) {
            this.logger.warn(`Entity default migration skipped/deferred: ${err?.message || err}`);
        }
    }
    async migrateDefaults() {
        const clients = await this.clientModel.find().exec();
        let createdCount = 0;
        let linkedMattersCount = 0;
        for (const client of clients) {
            let primary = await this.entityModel
                .findOne({ clientId: client._id, isPrimary: true })
                .exec();
            if (!primary) {
                primary = await this.entityModel.findOne({ clientId: client._id }).exec();
            }
            if (!primary) {
                const displayName = client.type === 'corporate'
                    ? client.companyName || client.email
                    : `${client.firstName || ''} ${client.lastName || ''}`.trim() || client.email;
                primary = await this.entityModel.create({
                    clientId: client._id,
                    name: displayName,
                    entityType: client.type === 'corporate' ? 'Group Holding' : 'Individual Principal',
                    registeredOffice: client.address
                        ? [client.address.street, client.address.city, client.address.state, client.address.country]
                            .filter(Boolean)
                            .join(', ')
                        : undefined,
                    isPrimary: true,
                    status: client.status || 'active',
                });
                createdCount++;
            }
            const res = await this.matterModel
                .updateMany({ clientId: client._id, $or: [{ entityId: { $exists: false } }, { entityId: null }] }, { $set: { entityId: primary._id } })
                .exec();
            linkedMattersCount += res.modifiedCount || 0;
        }
        if (createdCount > 0 || linkedMattersCount > 0) {
            this.logger.log(`Idempotent Entity migration: created ${createdCount} primary entities, linked ${linkedMattersCount} matters.`);
        }
        return { createdEntities: createdCount, linkedMatters: linkedMattersCount };
    }
};
exports.EntitiesService = EntitiesService;
exports.EntitiesService = EntitiesService = EntitiesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(entity_schema_1.Entity.name)),
    __param(1, (0, mongoose_1.InjectModel)(client_schema_1.Client.name)),
    __param(2, (0, mongoose_1.InjectModel)(matter_schema_1.Matter.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], EntitiesService);
//# sourceMappingURL=entities.service.js.map