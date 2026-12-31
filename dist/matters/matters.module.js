"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MattersModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const matter_schema_1 = require("./schemas/matter.schema");
const matters_controller_1 = require("./matters.controller");
const user_schema_1 = require("../users/schemas/user.schema");
const client_schema_1 = require("../clients/schemas/client.schema");
const document_schema_1 = require("../documents/schemas/document.schema");
const invoice_schema_1 = require("../invoices/schemas/invoice.schema");
const event_schema_1 = require("../events/schemas/event.schema");
const message_schema_1 = require("../communications/schemas/message.schema");
const auditlog_schema_1 = require("../audit/schemas/auditlog.schema");
let MattersModule = class MattersModule {
};
exports.MattersModule = MattersModule;
exports.MattersModule = MattersModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: matter_schema_1.Matter.name, schema: matter_schema_1.MatterSchema },
                { name: user_schema_1.User.name, schema: user_schema_1.UserSchema },
                { name: client_schema_1.Client.name, schema: client_schema_1.ClientSchema },
                { name: document_schema_1.AppDocument.name, schema: document_schema_1.AppDocumentSchema },
                { name: invoice_schema_1.Invoice.name, schema: invoice_schema_1.InvoiceSchema },
                { name: event_schema_1.Event.name, schema: event_schema_1.EventSchema },
                { name: message_schema_1.Message.name, schema: message_schema_1.MessageSchema },
                { name: auditlog_schema_1.AuditLog.name, schema: auditlog_schema_1.AuditLogSchema },
            ])
        ],
        providers: [],
        controllers: [matters_controller_1.MattersController],
        exports: [mongoose_1.MongooseModule],
    })
], MattersModule);
//# sourceMappingURL=matters.module.js.map