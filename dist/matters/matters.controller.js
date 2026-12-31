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
exports.MattersController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const matter_schema_1 = require("./schemas/matter.schema");
const user_schema_1 = require("../users/schemas/user.schema");
const client_schema_1 = require("../clients/schemas/client.schema");
const document_schema_1 = require("../documents/schemas/document.schema");
const invoice_schema_1 = require("../invoices/schemas/invoice.schema");
const event_schema_1 = require("../events/schemas/event.schema");
const message_schema_1 = require("../communications/schemas/message.schema");
const auditlog_schema_1 = require("../audit/schemas/auditlog.schema");
const request_context_1 = require("../auth/request-context");
let MattersController = class MattersController {
    matterModel;
    userModel;
    clientModel;
    documentModel;
    invoiceModel;
    eventModel;
    messageModel;
    auditLogModel;
    constructor(matterModel, userModel, clientModel, documentModel, invoiceModel, eventModel, messageModel, auditLogModel) {
        this.matterModel = matterModel;
        this.userModel = userModel;
        this.clientModel = clientModel;
        this.documentModel = documentModel;
        this.invoiceModel = invoiceModel;
        this.eventModel = eventModel;
        this.messageModel = messageModel;
        this.auditLogModel = auditLogModel;
    }
    isAdminRole(role) {
        const normalized = (role || '').toLowerCase().trim();
        return ['super_admin', 'superadmin', 'admin', 'managing_partner', 'exec_secretary'].includes(normalized);
    }
    isSuperAdminRole(role) {
        const normalized = (role || '').toLowerCase().trim();
        return ['super_admin', 'superadmin', 'managing_partner'].includes(normalized);
    }
    async resolveLawyerUserIds(headerId, headerEmail, headerName) {
        const ids = [];
        if (headerId && mongoose_2.Types.ObjectId.isValid(headerId)) {
            ids.push(new mongoose_2.Types.ObjectId(headerId));
        }
        if (headerEmail) {
            const userByEmail = await this.userModel.findOne({ email: headerEmail.toLowerCase() }).exec();
            if (userByEmail && !ids.some(i => i.equals(userByEmail._id))) {
                ids.push(userByEmail._id);
            }
        }
        if (headerName && ids.length === 0) {
            const userByName = await this.userModel.findOne({
                $or: [
                    { firstName: { $regex: new RegExp(headerName, 'i') } },
                    { lastName: { $regex: new RegExp(headerName, 'i') } }
                ]
            }).exec();
            if (userByName && !ids.some(i => i.equals(userByName._id))) {
                ids.push(userByName._id);
            }
        }
        return ids;
    }
    async create(createMatterDto, req, headerRole) {
        const effectiveRole = (0, request_context_1.normalizeRole)(req?.user?.role || headerRole);
        if (effectiveRole === 'lawyer' || (0, request_context_1.isClientRole)(effectiveRole) || (0, request_context_1.isExternalRole)(effectiveRole) || effectiveRole === 'auditor') {
            throw new common_1.ForbiddenException('Only Administrators have permission to register new matters.');
        }
        const payload = { ...createMatterDto };
        if (payload.entityId && mongoose_2.Types.ObjectId.isValid(payload.entityId)) {
            payload.entityId = new mongoose_2.Types.ObjectId(payload.entityId);
        }
        else {
            delete payload.entityId;
        }
        if (payload.courtName && !payload.court?.name) {
            payload.court = { ...(payload.court || {}), name: payload.courtName };
        }
        else if (payload.court?.name && !payload.courtName) {
            payload.courtName = payload.court.name;
        }
        if (payload.suitNumber && !payload.court?.suitNumber) {
            payload.court = { ...(payload.court || {}), suitNumber: payload.suitNumber, caseNumber: payload.suitNumber };
        }
        else if (payload.court?.suitNumber && !payload.suitNumber) {
            payload.suitNumber = payload.court.suitNumber;
        }
        if (payload.state !== undefined) {
            payload.state = String(payload.state).trim();
            payload.court = { ...(payload.court || {}), location: payload.state };
        }
        else if (payload.court?.location && !payload.state) {
            payload.state = String(payload.court.location).trim();
        }
        if (payload.opposingParty !== undefined) {
            payload.opposingParty = String(payload.opposingParty).trim();
        }
        if (payload.opposingCounselDetails || payload.opposingCounsel !== undefined) {
            const details = payload.opposingCounselDetails || {};
            const resolvedName = String(details.name ?? payload.opposingCounsel ?? '').trim();
            payload.opposingCounsel = resolvedName;
            payload.opposingCounselDetails = {
                name: resolvedName,
                firm: String(details.firm ?? '').trim(),
                phone: String(details.phone ?? '').trim(),
                email: String(details.email ?? '').trim(),
                address: String(details.address ?? '').trim(),
            };
        }
        const createdMatter = new this.matterModel(payload);
        return await createdMatter.save();
    }
    async findAll(req, headerRole, headerId, headerEmail, headerName) {
        const authUser = req?.user;
        const effectiveRole = (0, request_context_1.normalizeRole)(authUser?.role || headerRole);
        const effectiveId = authUser?.userId || headerId;
        const effectiveEmail = authUser?.email || headerEmail;
        if ((0, request_context_1.isClientRole)(effectiveRole)) {
            const clientFilter = {
                status: { $not: /^archived$/i },
                publicationState: { $ne: 'internal_stalwart' },
            };
            const cid = authUser?.clientId || authUser?.userId;
            if (cid) {
                const candidates = [cid];
                if (mongoose_2.Types.ObjectId.isValid(cid))
                    candidates.push(new mongoose_2.Types.ObjectId(cid));
                clientFilter.clientId = { $in: candidates };
            }
            return await this.matterModel.find(clientFilter).sort({ createdAt: -1 }).exec();
        }
        if ((0, request_context_1.isExternalRole)(effectiveRole)) {
            const assignedIds = (authUser?.assignedMatterIds || [])
                .filter((id) => mongoose_2.Types.ObjectId.isValid(id))
                .map((id) => new mongoose_2.Types.ObjectId(id));
            const orClauses = [];
            if (assignedIds.length > 0) {
                orClauses.push({ _id: { $in: assignedIds } });
            }
            if (authUser?.organisationId && mongoose_2.Types.ObjectId.isValid(authUser.organisationId)) {
                orClauses.push({ externalOrganisationIds: new mongoose_2.Types.ObjectId(authUser.organisationId) });
            }
            if (orClauses.length === 0)
                return [];
            return await this.matterModel.find({
                $or: orClauses,
                status: { $not: /^archived$/i },
                publicationState: { $ne: 'internal_stalwart' },
            }).sort({ createdAt: -1 }).exec();
        }
        if (effectiveRole === 'lawyer') {
            const lawyerIds = await this.resolveLawyerUserIds(effectiveId, effectiveEmail, headerName);
            if (lawyerIds.length === 0) {
                return [];
            }
            return await this.matterModel.find({
                $or: [
                    { assignedLawyerIds: { $in: lawyerIds } },
                    { assignedPartnerId: { $in: lawyerIds } }
                ]
            }).sort({ createdAt: -1 }).exec();
        }
        return await this.matterModel.find().sort({ createdAt: -1 }).exec();
    }
    async findOne(id, req, headerRole, headerId, headerEmail, headerName) {
        const matter = await this.matterModel.findById(id).exec();
        if (!matter) {
            throw new common_1.NotFoundException(`Matter ${id} not found`);
        }
        const authUser = req?.user;
        const effectiveRole = (0, request_context_1.normalizeRole)(authUser?.role || headerRole);
        const effectiveId = authUser?.userId || headerId;
        const effectiveEmail = authUser?.email || headerEmail;
        if ((0, request_context_1.isClientRole)(effectiveRole)) {
            if (String(matter.status || '').toLowerCase() === 'archived' || matter.publicationState === 'internal_stalwart') {
                throw new common_1.NotFoundException(`Matter ${id} not found`);
            }
            const cid = authUser?.clientId || authUser?.userId;
            if (cid && String(matter.clientId) !== String(cid)) {
                throw new common_1.ForbiddenException('Access denied: This matter does not belong to your account.');
            }
        }
        if ((0, request_context_1.isExternalRole)(effectiveRole)) {
            const assigned = (authUser?.assignedMatterIds || []).map(String);
            if (!assigned.includes(String(matter._id)) || matter.publicationState === 'internal_stalwart') {
                throw new common_1.ForbiddenException('Access denied: You are only permitted to access assigned engagements.');
            }
        }
        if (effectiveRole === 'lawyer') {
            const lawyerIds = await this.resolveLawyerUserIds(effectiveId, effectiveEmail, headerName);
            const isAssigned = lawyerIds.some(lid => (matter.assignedLawyerIds || []).some((aid) => aid.toString() === lid.toString()) ||
                (matter.assignedPartnerId && matter.assignedPartnerId.toString() === lid.toString()));
            if (!isAssigned) {
                throw new common_1.ForbiddenException('Access denied: You are only permitted to access matters assigned to you.');
            }
        }
        return matter;
    }
    async reassignClient(id, body, headerRole, headerId, headerEmail, headerName) {
        const role = body?.userRole || headerRole;
        if (!this.isAdminRole(role)) {
            throw new common_1.ForbiddenException('Only Administrators have permission to move a matter to another client.');
        }
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid matter identifier.');
        }
        const newClientIdRaw = (body?.clientId || '').toString().trim();
        if (!newClientIdRaw || !mongoose_2.Types.ObjectId.isValid(newClientIdRaw)) {
            throw new common_1.BadRequestException('A valid destination client must be selected.');
        }
        const matter = await this.matterModel.findById(id).exec();
        if (!matter) {
            throw new common_1.NotFoundException(`Matter ${id} not found`);
        }
        const targetClient = await this.clientModel.findById(newClientIdRaw).exec();
        if (!targetClient) {
            throw new common_1.NotFoundException(`Target client ${newClientIdRaw} not found`);
        }
        const previousClientId = matter.clientId ? matter.clientId.toString() : '';
        const newClientObjectId = targetClient._id;
        const newClientIdStr = newClientObjectId.toString();
        const targetClientName = (targetClient.type || '').toLowerCase() === 'corporate'
            ? targetClient.companyName || targetClient.email || 'Corporate Client'
            : `${targetClient.firstName || ''} ${targetClient.lastName || ''}`.trim() ||
                targetClient.companyName ||
                targetClient.email ||
                'Client';
        matter.clientId = newClientObjectId;
        const updatedMatter = await matter.save();
        const transferLinkedRecords = body?.transferLinkedRecords !== false;
        const transferred = { documents: 0, invoices: 0, events: 0, messages: 0 };
        if (transferLinkedRecords) {
            const matterIdentifiers = [matter._id, matter._id.toString()];
            if (matter.matterNumber) {
                matterIdentifiers.push(matter.matterNumber);
            }
            const [docRes, invRes, evRes, msgRes] = await Promise.all([
                this.documentModel.updateMany({ matterId: { $in: matterIdentifiers } }, { $set: { clientId: newClientObjectId } }),
                this.invoiceModel.updateMany({ caseId: { $in: matterIdentifiers } }, { $set: { clientId: newClientObjectId } }),
                this.eventModel.updateMany({ matterId: { $in: matterIdentifiers } }, { $set: { clientId: newClientObjectId } }),
                this.messageModel.updateMany({ matterId: { $in: [matter._id, matter._id.toString()] } }, { $set: { clientId: newClientObjectId, clientName: targetClientName } }),
            ]);
            transferred.documents = docRes.modifiedCount || 0;
            transferred.invoices = invRes.modifiedCount || 0;
            transferred.events = evRes.modifiedCount || 0;
            transferred.messages = msgRes.modifiedCount || 0;
        }
        try {
            if (headerId && mongoose_2.Types.ObjectId.isValid(headerId)) {
                await this.auditLogModel.create({
                    userId: new mongoose_2.Types.ObjectId(headerId),
                    action: 'MATTER_CLIENT_REASSIGNED',
                    entityType: 'Matter',
                    entityId: matter._id,
                    matterId: matter._id,
                    clientId: newClientObjectId,
                    metadata: {
                        matterNumber: matter.matterNumber,
                        matterTitle: matter.title,
                        previousClientId,
                        newClientId: newClientIdStr,
                        newClientName: targetClientName,
                        transferLinkedRecords,
                        transferred,
                        movedBy: headerName || headerEmail || 'Administrator',
                        reason: (body?.reason || '').toString().trim() || 'Matter moved to correct client by Administrator',
                    },
                });
            }
        }
        catch {
        }
        const movedSummary = [];
        if (transferred.documents > 0)
            movedSummary.push(`${transferred.documents} ${transferred.documents === 1 ? 'document' : 'documents'}`);
        if (transferred.invoices > 0)
            movedSummary.push(`${transferred.invoices} ${transferred.invoices === 1 ? 'invoice' : 'invoices'}`);
        if (transferred.events > 0)
            movedSummary.push(`${transferred.events} ${transferred.events === 1 ? 'event' : 'events'}`);
        if (transferred.messages > 0)
            movedSummary.push(`${transferred.messages} ${transferred.messages === 1 ? 'update' : 'updates'}`);
        const suffix = movedSummary.length > 0 ? ` (${movedSummary.join(', ')} transferred)` : '';
        return {
            message: `Matter "${matter.title}" moved to ${targetClientName}${suffix}.`,
            matter: updatedMatter,
            previousClientId,
            newClientId: newClientIdStr,
            newClientName: targetClientName,
            transferred,
        };
    }
    async update(id, updateMatterDto) {
        const payload = { ...updateMatterDto };
        if (payload.clientId && typeof payload.clientId === 'string' && mongoose_2.Types.ObjectId.isValid(payload.clientId)) {
            payload.clientId = new mongoose_2.Types.ObjectId(payload.clientId);
        }
        if (payload.courtName && !payload.court?.name) {
            payload.court = { ...(payload.court || {}), name: payload.courtName };
        }
        else if (payload.court?.name && !payload.courtName) {
            payload.courtName = payload.court.name;
        }
        if (payload.suitNumber && !payload.court?.suitNumber) {
            payload.court = { ...(payload.court || {}), suitNumber: payload.suitNumber, caseNumber: payload.suitNumber };
        }
        else if (payload.court?.suitNumber && !payload.suitNumber) {
            payload.suitNumber = payload.court.suitNumber;
        }
        if (payload.state !== undefined) {
            payload.state = String(payload.state).trim();
            payload.court = { ...(payload.court || {}), location: payload.state };
        }
        else if (payload.court?.location && !payload.state) {
            payload.state = String(payload.court.location).trim();
        }
        if (payload.opposingParty !== undefined) {
            payload.opposingParty = String(payload.opposingParty).trim();
        }
        if (payload.opposingCounselDetails || payload.opposingCounsel !== undefined) {
            const details = payload.opposingCounselDetails || {};
            const resolvedName = String(details.name ?? payload.opposingCounsel ?? '').trim();
            payload.opposingCounsel = resolvedName;
            payload.opposingCounselDetails = {
                name: resolvedName,
                firm: String(details.firm ?? '').trim(),
                phone: String(details.phone ?? '').trim(),
                email: String(details.email ?? '').trim(),
                address: String(details.address ?? '').trim(),
            };
        }
        return await this.matterModel.findByIdAndUpdate(id, payload, { new: true }).exec();
    }
    async assignLawyers(id, assignDto, headerRole) {
        if (headerRole === 'lawyer') {
            throw new common_1.ForbiddenException('Only Administrators have permission to assign lawyers to matters.');
        }
        return await this.matterModel.findByIdAndUpdate(id, { $addToSet: { assignedLawyerIds: { $each: assignDto.lawyerIds.map(i => new mongoose_2.Types.ObjectId(i)) } } }, { new: true }).exec();
    }
    async closeMatter(id, headerRole) {
        if (headerRole === 'lawyer') {
            throw new common_1.ForbiddenException('Only Administrators have permission to close matters.');
        }
        return await this.matterModel.findByIdAndUpdate(id, { status: 'closed', closedAt: new Date() }, { new: true }).exec();
    }
    async deleteMatter(id, body, headerRole, headerId, headerEmail, headerName) {
        const role = body?.userRole || headerRole;
        if (!this.isSuperAdminRole(role)) {
            throw new common_1.ForbiddenException('Only Super Administrators have permission to permanently delete cases/matters.');
        }
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid matter identifier.');
        }
        const matter = await this.matterModel.findById(id).exec();
        if (!matter) {
            throw new common_1.NotFoundException(`Matter ${id} not found`);
        }
        await this.matterModel.findByIdAndDelete(id).exec();
        try {
            if (headerId && mongoose_2.Types.ObjectId.isValid(headerId)) {
                await this.auditLogModel.create({
                    userId: new mongoose_2.Types.ObjectId(headerId),
                    action: 'MATTER_DELETED',
                    entityType: 'Matter',
                    entityId: matter._id,
                    clientId: matter.clientId,
                    metadata: {
                        matterNumber: matter.matterNumber,
                        matterTitle: matter.title,
                        matterType: matter.matterType,
                        status: matter.status,
                        deletedBy: headerName || headerEmail || 'Super Administrator',
                        reason: (body?.reason || '').toString().trim() || 'Case permanently deleted by Super Administrator',
                    },
                });
            }
        }
        catch {
        }
        return {
            message: `Case "${matter.title}" (${matter.matterNumber || id}) has been permanently deleted.`,
            deletedId: id,
        };
    }
};
exports.MattersController = MattersController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String]),
    __metadata("design:returntype", Promise)
], MattersController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Req)()),
    __param(1, (0, common_1.Headers)('x-user-role')),
    __param(2, (0, common_1.Headers)('x-user-id')),
    __param(3, (0, common_1.Headers)('x-user-email')),
    __param(4, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], MattersController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __param(3, (0, common_1.Headers)('x-user-id')),
    __param(4, (0, common_1.Headers)('x-user-email')),
    __param(5, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], MattersController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id/reassign-client'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __param(3, (0, common_1.Headers)('x-user-id')),
    __param(4, (0, common_1.Headers)('x-user-email')),
    __param(5, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], MattersController.prototype, "reassignClient", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], MattersController.prototype, "update", null);
__decorate([
    (0, common_1.Post)(':id/assign'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], MattersController.prototype, "assignLawyers", null);
__decorate([
    (0, common_1.Post)(':id/close'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('x-user-role')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], MattersController.prototype, "closeMatter", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __param(3, (0, common_1.Headers)('x-user-id')),
    __param(4, (0, common_1.Headers)('x-user-email')),
    __param(5, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], MattersController.prototype, "deleteMatter", null);
exports.MattersController = MattersController = __decorate([
    (0, common_1.Controller)('api/v1/matters'),
    __param(0, (0, mongoose_1.InjectModel)(matter_schema_1.Matter.name)),
    __param(1, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(2, (0, mongoose_1.InjectModel)(client_schema_1.Client.name)),
    __param(3, (0, mongoose_1.InjectModel)(document_schema_1.AppDocument.name)),
    __param(4, (0, mongoose_1.InjectModel)(invoice_schema_1.Invoice.name)),
    __param(5, (0, mongoose_1.InjectModel)(event_schema_1.Event.name)),
    __param(6, (0, mongoose_1.InjectModel)(message_schema_1.Message.name)),
    __param(7, (0, mongoose_1.InjectModel)(auditlog_schema_1.AuditLog.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], MattersController);
//# sourceMappingURL=matters.controller.js.map