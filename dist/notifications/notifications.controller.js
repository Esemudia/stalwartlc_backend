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
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const notification_schema_1 = require("./schemas/notification.schema");
const notification_service_1 = require("./notification.service");
const request_context_1 = require("../auth/request-context");
let NotificationsController = class NotificationsController {
    model;
    notificationService;
    constructor(model, notificationService) {
        this.model = model;
        this.notificationService = notificationService;
    }
    async create(createDto) {
        if (createDto.channels) {
            return this.notificationService.dispatch(createDto);
        }
        const created = new this.model(createDto);
        return await created.save();
    }
    async findAll(req) {
        const authUser = req?.user;
        if ((0, request_context_1.isAdminRole)(authUser?.role)) {
            return await this.model.find().sort({ createdAt: -1 }).limit(200).exec();
        }
        if (authUser?.userId && mongoose_2.Types.ObjectId.isValid(authUser.userId)) {
            return await this.model
                .find({ recipientId: new mongoose_2.Types.ObjectId(authUser.userId) })
                .sort({ createdAt: -1 })
                .limit(100)
                .exec();
        }
        return [];
    }
    async findOne(id) {
        return await this.model.findById(id).exec();
    }
    async update(id, updateDto) {
        return await this.model.findByIdAndUpdate(id, updateDto, { new: true }).exec();
    }
    async remove(id) {
        return await this.model.findByIdAndDelete(id).exec();
    }
};
exports.NotificationsController = NotificationsController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], NotificationsController.prototype, "remove", null);
exports.NotificationsController = NotificationsController = __decorate([
    (0, common_1.Controller)('api/v1/notifications'),
    __param(0, (0, mongoose_1.InjectModel)(notification_schema_1.Notification.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        notification_service_1.NotificationService])
], NotificationsController);
//# sourceMappingURL=notifications.controller.js.map