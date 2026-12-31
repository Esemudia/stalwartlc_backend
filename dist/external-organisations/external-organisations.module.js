"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExternalOrganisationsModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const external_organisation_schema_1 = require("./schemas/external-organisation.schema");
const external_invitation_schema_1 = require("./schemas/external-invitation.schema");
const external_organisations_controller_1 = require("./external-organisations.controller");
const user_schema_1 = require("../users/schemas/user.schema");
const matter_schema_1 = require("../matters/schemas/matter.schema");
const auditlog_schema_1 = require("../audit/schemas/auditlog.schema");
const communications_module_1 = require("../communications/communications.module");
const auth_module_1 = require("../auth/auth.module");
let ExternalOrganisationsModule = class ExternalOrganisationsModule {
};
exports.ExternalOrganisationsModule = ExternalOrganisationsModule;
exports.ExternalOrganisationsModule = ExternalOrganisationsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: external_organisation_schema_1.ExternalOrganisation.name, schema: external_organisation_schema_1.ExternalOrganisationSchema },
                { name: external_invitation_schema_1.ExternalInvitation.name, schema: external_invitation_schema_1.ExternalInvitationSchema },
                { name: user_schema_1.User.name, schema: user_schema_1.UserSchema },
                { name: matter_schema_1.Matter.name, schema: matter_schema_1.MatterSchema },
                { name: auditlog_schema_1.AuditLog.name, schema: auditlog_schema_1.AuditLogSchema },
            ]),
            communications_module_1.CommunicationsModule,
            auth_module_1.AuthModule,
        ],
        controllers: [external_organisations_controller_1.ExternalOrganisationsController],
        exports: [mongoose_1.MongooseModule],
    })
], ExternalOrganisationsModule);
//# sourceMappingURL=external-organisations.module.js.map