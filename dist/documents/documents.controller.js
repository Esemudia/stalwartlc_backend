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
exports.DocumentsController = void 0;
const common_1 = require("@nestjs/common");
const platform_express_1 = require("@nestjs/platform-express");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const document_schema_1 = require("./schemas/document.schema");
const document_alteration_request_schema_1 = require("./schemas/document-alteration-request.schema");
const matter_schema_1 = require("../matters/schemas/matter.schema");
const user_schema_1 = require("../users/schemas/user.schema");
const auditlog_schema_1 = require("../audit/schemas/auditlog.schema");
const multer_1 = require("multer");
const path_1 = require("path");
const request_context_1 = require("../auth/request-context");
const DOCUMENT_UPLOAD_OPTIONS = {
    storage: (0, multer_1.diskStorage)({
        destination: './uploads/documents',
        filename: (req, file, cb) => {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
            const ext = (0, path_1.extname)(file.originalname);
            cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
    }),
    limits: {
        fileSize: 50 * 1024 * 1024,
        fieldSize: 50 * 1024 * 1024,
    },
};
let DocumentsController = class DocumentsController {
    documentModel;
    alterationRequestModel;
    matterModel;
    userModel;
    auditLogModel;
    constructor(documentModel, alterationRequestModel, matterModel, userModel, auditLogModel) {
        this.documentModel = documentModel;
        this.alterationRequestModel = alterationRequestModel;
        this.matterModel = matterModel;
        this.userModel = userModel;
        this.auditLogModel = auditLogModel;
    }
    isAdminRole(role) {
        const normalized = (role || '').toLowerCase().trim();
        return [
            'super_admin',
            'superadmin',
            'admin',
            'managing_partner',
            'exec_secretary',
        ].includes(normalized);
    }
    normalizeCategory(category) {
        const raw = (category || '').trim();
        if (!raw)
            return 'Court Processes';
        const exact = document_schema_1.DOCUMENT_CATEGORIES.find(c => c.toLowerCase() === raw.toLowerCase());
        if (exact)
            return exact;
        const lower = raw.toLowerCase();
        if (lower.includes('exhibit') || lower.includes('evidence'))
            return 'Exhibits';
        if (lower.includes('judgement') || lower.includes('judgment'))
            return 'Judgement';
        if (lower.includes('ruling'))
            return 'Ruling';
        if (lower.includes('agreement') || lower.includes('contract'))
            return 'Agreements';
        if (lower.includes('letter') || lower.includes('correspondence'))
            return 'Letter';
        if (lower.includes('petition'))
            return 'Petition';
        if (lower.includes('affidavit'))
            return 'Affidavit';
        if (lower.includes('pleading'))
            return 'Court Pleadings';
        if (lower.includes('deed'))
            return 'Deed';
        if (lower === 'will' || lower.includes('testament'))
            return 'Will';
        if (lower.includes('trust'))
            return 'Trust';
        if (lower.includes('business'))
            return 'Business Documents';
        if (lower.includes('general'))
            return 'General Documents';
        if (lower.includes('other'))
            return 'Others';
        return 'Court Processes';
    }
    parseFilingDate(raw) {
        if (raw === undefined || raw === null || String(raw).trim() === '') {
            return undefined;
        }
        const parsed = new Date(raw);
        if (Number.isNaN(parsed.getTime())) {
            throw new common_1.BadRequestException('Invalid filing date format.');
        }
        return parsed;
    }
    async writeAuditLog(params) {
        try {
            let userObjectId;
            if (params.headerId && mongoose_2.Types.ObjectId.isValid(params.headerId)) {
                userObjectId = new mongoose_2.Types.ObjectId(params.headerId);
            }
            else if (params.headerEmail) {
                const user = await this.userModel
                    .findOne({ email: params.headerEmail.toLowerCase() })
                    .exec();
                if (user?._id) {
                    userObjectId = user._id;
                }
            }
            if (!userObjectId)
                return;
            await this.auditLogModel.create({
                userId: userObjectId,
                action: params.action,
                entityType: 'AppDocument',
                entityId: params.entityId,
                matterId: params.matterId,
                metadata: params.metadata || {},
            });
        }
        catch {
        }
    }
    async resolveLawyerUserIds(headerId, headerEmail, headerName) {
        const ids = [];
        if (headerId && mongoose_2.Types.ObjectId.isValid(headerId)) {
            ids.push(new mongoose_2.Types.ObjectId(headerId));
        }
        if (headerEmail) {
            const userByEmail = await this.userModel
                .findOne({ email: headerEmail.toLowerCase() })
                .exec();
            if (userByEmail && !ids.some(i => i.equals(userByEmail._id))) {
                ids.push(userByEmail._id);
            }
        }
        if (headerName && ids.length === 0) {
            const userByName = await this.userModel
                .findOne({
                $or: [
                    { firstName: { $regex: new RegExp(headerName, 'i') } },
                    { lastName: { $regex: new RegExp(headerName, 'i') } },
                ],
            })
                .exec();
            if (userByName && !ids.some(i => i.equals(userByName._id))) {
                ids.push(userByName._id);
            }
        }
        return ids;
    }
    async resolveLawyerAssignedMatters(headerId, headerEmail, headerName) {
        const lawyerIds = await this.resolveLawyerUserIds(headerId, headerEmail, headerName);
        if (lawyerIds.length === 0) {
            return { matters: [], identifiers: [] };
        }
        const matters = await this.matterModel
            .find({
            $or: [
                { assignedLawyerIds: { $in: lawyerIds } },
                { assignedPartnerId: { $in: lawyerIds } },
            ],
        })
            .exec();
        const identifiers = [];
        for (const m of matters) {
            identifiers.push(m._id);
            identifiers.push(m._id.toString());
            if (m.matterNumber) {
                identifiers.push(m.matterNumber);
            }
        }
        return { matters, identifiers };
    }
    async createAlterationRequestInternal(params) {
        const { documentId, body, file, headerRole, headerId, headerEmail, headerName } = params;
        if (!mongoose_2.Types.ObjectId.isValid(documentId)) {
            throw new common_1.BadRequestException('Invalid document identifier.');
        }
        const doc = await this.documentModel.findById(documentId).exec();
        if (!doc) {
            throw new common_1.NotFoundException(`Document ${documentId} not found`);
        }
        const requesterRole = (body?.requestedByRole || body?.userRole || headerRole || 'lawyer')
            .toString()
            .trim();
        const requesterName = (body?.requestedByName || headerName || headerEmail || 'Staff Member')
            .toString()
            .trim();
        const requesterEmail = (body?.requestedByEmail || headerEmail || '').toString().trim();
        if (requesterRole.toLowerCase() === 'lawyer') {
            const { identifiers } = await this.resolveLawyerAssignedMatters(headerId, headerEmail, headerName);
            const docMatterId = doc.matterId?.toString();
            if (docMatterId && !identifiers.some(i => i.toString() === docMatterId)) {
                throw new common_1.ForbiddenException('Access denied: You can only request alterations on documents in cases assigned to you.');
            }
        }
        const actionType = ['edit', 'delete', 'replace_file', 'other'].includes(params.actionType)
            ? params.actionType
            : 'edit';
        const reason = (body?.reason || '').toString().trim();
        if (!reason) {
            throw new common_1.BadRequestException('A reason is required when submitting a document alteration request.');
        }
        const proposedChanges = {};
        const previousValues = {};
        let rawChanges = body || {};
        if (typeof body?.proposedChanges === 'string') {
            try {
                rawChanges = { ...body, ...JSON.parse(body.proposedChanges) };
            }
            catch {
                throw new common_1.BadRequestException('Invalid proposedChanges payload.');
            }
        }
        else if (body?.proposedChanges && typeof body.proposedChanges === 'object') {
            rawChanges = { ...body, ...body.proposedChanges };
        }
        if (actionType !== 'delete') {
            if (rawChanges.name !== undefined && String(rawChanges.name).trim() !== '') {
                const nextName = String(rawChanges.name).trim();
                if (nextName !== doc.name) {
                    previousValues.name = doc.name;
                    proposedChanges.name = nextName;
                }
            }
            if (rawChanges.category !== undefined && String(rawChanges.category).trim() !== '') {
                const nextCategory = this.normalizeCategory(String(rawChanges.category));
                if (nextCategory !== doc.category) {
                    previousValues.category = doc.category;
                    proposedChanges.category = nextCategory;
                }
            }
            const rawFilingDate = rawChanges.filingdate ?? rawChanges.filing_date ?? rawChanges.filingDate;
            if (rawFilingDate !== undefined && String(rawFilingDate).trim() !== '') {
                const parsedFilingDate = this.parseFilingDate(rawFilingDate);
                const prevIso = doc.filingdate ? new Date(doc.filingdate).toISOString().slice(0, 10) : '';
                const nextIso = parsedFilingDate ? parsedFilingDate.toISOString().slice(0, 10) : '';
                if (parsedFilingDate && nextIso !== prevIso) {
                    previousValues.filingdate = doc.filingdate || null;
                    proposedChanges.filingdate = parsedFilingDate;
                }
            }
            if (rawChanges.description !== undefined) {
                const nextDesc = String(rawChanges.description).trim();
                if (nextDesc !== (doc.description || '')) {
                    previousValues.description = doc.description || '';
                    proposedChanges.description = nextDesc;
                }
            }
            if (rawChanges.status !== undefined && String(rawChanges.status).trim() !== '') {
                const nextStatus = String(rawChanges.status).trim();
                if (nextStatus !== doc.status) {
                    previousValues.status = doc.status;
                    proposedChanges.status = nextStatus;
                }
            }
            if (rawChanges.confidentiality !== undefined &&
                String(rawChanges.confidentiality).trim() !== '') {
                const nextConf = String(rawChanges.confidentiality).trim();
                if (nextConf !== doc.confidentiality) {
                    previousValues.confidentiality = doc.confidentiality;
                    proposedChanges.confidentiality = nextConf;
                }
            }
            if (rawChanges.matterId !== undefined && String(rawChanges.matterId).trim() !== '') {
                const nextMatterId = String(rawChanges.matterId).trim();
                if (nextMatterId !== (doc.matterId?.toString() || '')) {
                    previousValues.matterId = doc.matterId?.toString() || null;
                    proposedChanges.matterId = mongoose_2.Types.ObjectId.isValid(nextMatterId)
                        ? new mongoose_2.Types.ObjectId(nextMatterId)
                        : nextMatterId;
                }
            }
            if (Array.isArray(rawChanges.tags)) {
                previousValues.tags = doc.tags || [];
                proposedChanges.tags = rawChanges.tags;
            }
            if (file) {
                previousValues.originalFileName = doc.originalFileName;
                previousValues.fileUrl = doc.fileUrl;
                previousValues.currentVersion = doc.currentVersion || 1;
                proposedChanges.originalFileName = file.originalname;
                proposedChanges.fileUrl = `/api/v1/documents/serve/${file.filename}`;
                proposedChanges.currentVersion = (doc.currentVersion || 1) + 1;
            }
            if (actionType === 'replace_file' && !file) {
                throw new common_1.BadRequestException('A replacement file attachment is required for a file replacement request.');
            }
            if (actionType === 'edit' && Object.keys(proposedChanges).length === 0) {
                throw new common_1.BadRequestException('Please specify at least one change to request an edit.');
            }
            if (actionType === 'other' && rawChanges.alterationDetails) {
                proposedChanges.alterationDetails = String(rawChanges.alterationDetails).trim();
            }
        }
        else {
            previousValues.name = doc.name;
            previousValues.documentNumber = doc.documentNumber;
            previousValues.category = doc.category;
            previousValues.originalFileName = doc.originalFileName;
            previousValues.filingdate = doc.filingdate || null;
        }
        const requestDoc = new this.alterationRequestModel({
            documentId: doc._id,
            documentName: doc.name,
            documentNumber: doc.documentNumber,
            matterId: doc.matterId,
            actionType,
            status: 'pending',
            proposedChanges,
            previousValues,
            reason,
            requestedById: headerId && mongoose_2.Types.ObjectId.isValid(headerId)
                ? new mongoose_2.Types.ObjectId(headerId)
                : undefined,
            requestedByName: requesterName,
            requestedByEmail: requesterEmail || undefined,
            requestedByRole: requesterRole,
        });
        const saved = await requestDoc.save();
        await this.writeAuditLog({
            headerId,
            headerEmail,
            action: `DOCUMENT_ALTERATION_REQUESTED_${actionType.toUpperCase()}`,
            entityId: doc._id,
            matterId: doc.matterId,
            metadata: {
                requestId: saved._id,
                actionType,
                reason,
                proposedChanges,
                requestedByName: requesterName,
                requestedByRole: requesterRole,
            },
        });
        return {
            pendingApproval: true,
            message: 'Alteration request submitted successfully. Changes will take effect once approved by an Administrator.',
            request: saved,
        };
    }
    async uploadFile(file, body, headerRole, headerId, headerEmail, headerName) {
        if (!file) {
            throw new common_1.BadRequestException('Physical file attachment is required.');
        }
        const role = body.userRole || headerRole;
        if (role === 'lawyer') {
            const targetMatterId = body.matterId;
            if (!targetMatterId) {
                throw new common_1.BadRequestException('Matter reference is required for lawyer document uploads.');
            }
            const { identifiers } = await this.resolveLawyerAssignedMatters(headerId, headerEmail, headerName);
            const isAssigned = identifiers.some(i => i.toString() === targetMatterId.toString());
            if (!isAssigned) {
                throw new common_1.ForbiddenException('Access denied: You can only upload documents to cases assigned to you.');
            }
        }
        const rawFilingDate = body?.filingdate || body?.filing_date || body?.filingDate;
        const parsedFilingDate = this.parseFilingDate(rawFilingDate);
        const isExternalUploader = (0, request_context_1.isExternalRole)((0, request_context_1.normalizeRole)(body?.userRole));
        const defaultPubState = body?.workstreamId || isExternalUploader ? 'internal_stalwart' : 'client_published';
        const createDto = {
            ...body,
            category: this.normalizeCategory(body.category),
            originalFileName: file.originalname,
            fileUrl: `/api/v1/documents/serve/${file.filename}`,
            uploadedBy: headerId && mongoose_2.Types.ObjectId.isValid(headerId)
                ? new mongoose_2.Types.ObjectId(headerId)
                : undefined,
            workstreamId: body?.workstreamId && mongoose_2.Types.ObjectId.isValid(body.workstreamId)
                ? new mongoose_2.Types.ObjectId(body.workstreamId)
                : undefined,
            authorOrgId: body?.authorOrgId && mongoose_2.Types.ObjectId.isValid(body.authorOrgId)
                ? new mongoose_2.Types.ObjectId(body.authorOrgId)
                : undefined,
            publicationState: isExternalUploader
                ? 'joint_legal_team'
                : body?.publicationState || defaultPubState,
            filingdate: parsedFilingDate,
        };
        const created = new this.documentModel(createDto);
        return await created.save();
    }
    async serveFile(filename, req, res) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'lawyer') {
            const doc = await this.documentModel
                .findOne({ fileUrl: { $regex: `${filename.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$` } })
                .exec();
            if (doc && doc.matterId) {
                const matter = await this.matterModel.findById(doc.matterId).exec();
                if ((0, request_context_1.isClientRole)(role)) {
                    const cid = authUser?.clientId || authUser?.userId;
                    if (!matter || String(matter.clientId) !== String(cid) || matter.publicationState === 'internal_stalwart') {
                        throw new common_1.ForbiddenException('Access denied: You are not permitted to download this document.');
                    }
                }
                else if ((0, request_context_1.isExternalRole)(role)) {
                    const assigned = (authUser?.assignedMatterIds || []).map(String);
                    if (!matter || !assigned.includes(String(matter._id)) || matter.publicationState === 'internal_stalwart') {
                        throw new common_1.ForbiddenException('Access denied: Document is outside your assigned engagement scope.');
                    }
                }
                else if (role === 'lawyer') {
                    const { identifiers } = await this.resolveLawyerAssignedMatters(authUser?.userId, authUser?.email);
                    if (!identifiers.some(i => i.toString() === String(doc.matterId))) {
                        throw new common_1.ForbiddenException('Access denied: Document is not on your assigned matters.');
                    }
                }
            }
        }
        const ext = (0, path_1.extname)(filename).toLowerCase();
        let contentType = 'application/octet-stream';
        if (ext === '.pdf')
            contentType = 'application/pdf';
        else if (ext === '.docx' || ext === '.doc')
            contentType =
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        else if (ext === '.png')
            contentType = 'image/png';
        else if (ext === '.jpg' || ext === '.jpeg')
            contentType = 'image/jpeg';
        return res.sendFile(filename, {
            root: './uploads/documents',
            headers: {
                'Content-Type': contentType,
                'Content-Disposition': `inline; filename="${filename}"`,
            },
        });
    }
    async listAlterationRequests(status, documentId, headerRole, headerId, headerEmail, headerName) {
        const filter = {};
        if (status && status !== 'all') {
            filter.status = status;
        }
        if (documentId && mongoose_2.Types.ObjectId.isValid(documentId)) {
            filter.documentId = new mongoose_2.Types.ObjectId(documentId);
        }
        if (headerRole && !this.isAdminRole(headerRole)) {
            const orClauses = [];
            if (headerId && mongoose_2.Types.ObjectId.isValid(headerId)) {
                orClauses.push({ requestedById: new mongoose_2.Types.ObjectId(headerId) });
            }
            if (headerEmail) {
                orClauses.push({ requestedByEmail: headerEmail });
            }
            if (headerName) {
                orClauses.push({ requestedByName: headerName });
            }
            if (headerRole.toLowerCase() === 'lawyer') {
                const { identifiers } = await this.resolveLawyerAssignedMatters(headerId, headerEmail, headerName);
                if (identifiers.length > 0) {
                    orClauses.push({ matterId: { $in: identifiers } });
                }
            }
            if (orClauses.length === 0) {
                return [];
            }
            filter.$or = orClauses;
        }
        return await this.alterationRequestModel
            .find(filter)
            .sort({ createdAt: -1 })
            .exec();
    }
    async getPendingAlterationCount(headerRole, headerId, headerEmail, headerName) {
        const list = await this.listAlterationRequests('pending', undefined, headerRole, headerId, headerEmail, headerName);
        return { count: list.length };
    }
    async approveAlterationRequest(requestId, body, headerRole, headerId, headerEmail, headerName) {
        const role = body?.role || headerRole;
        if (!this.isAdminRole(role)) {
            throw new common_1.ForbiddenException('Only Administrators have permission to approve document alteration requests.');
        }
        if (!mongoose_2.Types.ObjectId.isValid(requestId)) {
            throw new common_1.BadRequestException('Invalid alteration request ID.');
        }
        const request = await this.alterationRequestModel.findById(requestId).exec();
        if (!request) {
            throw new common_1.NotFoundException(`Alteration request ${requestId} not found.`);
        }
        if (request.status !== 'pending') {
            throw new common_1.BadRequestException(`This alteration request has already been ${request.status}.`);
        }
        const doc = await this.documentModel.findById(request.documentId).exec();
        if (!doc) {
            throw new common_1.NotFoundException('Target document no longer exists in the vault.');
        }
        const reviewerName = (body?.reviewedByName || headerName || headerEmail || 'Administrator')
            .toString()
            .trim();
        const reviewNote = body?.reviewNote ? String(body.reviewNote).trim() : undefined;
        let resultingDocument = doc;
        if (request.actionType === 'delete') {
            await this.documentModel.findByIdAndDelete(doc._id).exec();
            resultingDocument = null;
            await this.alterationRequestModel
                .updateMany({
                documentId: doc._id,
                _id: { $ne: request._id },
                status: 'pending',
            }, {
                status: 'cancelled',
                reviewedByName: reviewerName,
                reviewedByRole: role,
                reviewedAt: new Date(),
                reviewNote: 'Auto-cancelled because the target document was deleted.',
            })
                .exec();
        }
        else {
            const changes = request.proposedChanges || {};
            const updatePayload = {};
            if (changes.name !== undefined)
                updatePayload.name = changes.name;
            if (changes.category !== undefined) {
                updatePayload.category = this.normalizeCategory(changes.category);
            }
            if (changes.filingdate !== undefined) {
                updatePayload.filingdate = this.parseFilingDate(changes.filingdate);
            }
            if (changes.description !== undefined) {
                updatePayload.description = changes.description;
            }
            if (changes.status !== undefined)
                updatePayload.status = changes.status;
            if (changes.confidentiality !== undefined) {
                updatePayload.confidentiality = changes.confidentiality;
            }
            if (changes.matterId !== undefined) {
                updatePayload.matterId = mongoose_2.Types.ObjectId.isValid(changes.matterId)
                    ? new mongoose_2.Types.ObjectId(changes.matterId)
                    : changes.matterId;
            }
            if (Array.isArray(changes.tags)) {
                updatePayload.tags = changes.tags;
            }
            if (changes.fileUrl !== undefined) {
                updatePayload.fileUrl = changes.fileUrl;
                if (changes.originalFileName !== undefined) {
                    updatePayload.originalFileName = changes.originalFileName;
                }
                updatePayload.currentVersion = (doc.currentVersion || 1) + 1;
            }
            if (Object.keys(updatePayload).length > 0) {
                resultingDocument = await this.documentModel
                    .findByIdAndUpdate(doc._id, updatePayload, { new: true })
                    .exec();
            }
        }
        request.status = 'approved';
        request.reviewedById =
            headerId && mongoose_2.Types.ObjectId.isValid(headerId)
                ? new mongoose_2.Types.ObjectId(headerId)
                : undefined;
        request.reviewedByName = reviewerName;
        request.reviewedByRole = role;
        request.reviewedAt = new Date();
        if (reviewNote)
            request.reviewNote = reviewNote;
        await request.save();
        await this.writeAuditLog({
            headerId,
            headerEmail,
            action: `DOCUMENT_ALTERATION_APPROVED_${request.actionType.toUpperCase()}`,
            entityId: doc._id,
            matterId: doc.matterId,
            metadata: {
                requestId: request._id,
                actionType: request.actionType,
                proposedChanges: request.proposedChanges,
                reviewedByName: reviewerName,
                reviewNote,
            },
        });
        return {
            message: 'Alteration request approved and applied to the document.',
            request,
            document: resultingDocument,
        };
    }
    async rejectAlterationRequest(requestId, body, headerRole, headerId, headerEmail, headerName) {
        const role = body?.role || headerRole;
        if (!this.isAdminRole(role)) {
            throw new common_1.ForbiddenException('Only Administrators have permission to reject document alteration requests.');
        }
        if (!mongoose_2.Types.ObjectId.isValid(requestId)) {
            throw new common_1.BadRequestException('Invalid alteration request ID.');
        }
        const request = await this.alterationRequestModel.findById(requestId).exec();
        if (!request) {
            throw new common_1.NotFoundException(`Alteration request ${requestId} not found.`);
        }
        if (request.status !== 'pending') {
            throw new common_1.BadRequestException(`This alteration request has already been ${request.status}.`);
        }
        const reviewerName = (body?.reviewedByName || headerName || headerEmail || 'Administrator')
            .toString()
            .trim();
        const reviewNote = (body?.reason || body?.reviewNote || '').toString().trim() ||
            'Rejected by administration review.';
        request.status = 'rejected';
        request.reviewedById =
            headerId && mongoose_2.Types.ObjectId.isValid(headerId)
                ? new mongoose_2.Types.ObjectId(headerId)
                : undefined;
        request.reviewedByName = reviewerName;
        request.reviewedByRole = role;
        request.reviewedAt = new Date();
        request.reviewNote = reviewNote;
        await request.save();
        await this.writeAuditLog({
            headerId,
            headerEmail,
            action: `DOCUMENT_ALTERATION_REJECTED_${request.actionType.toUpperCase()}`,
            entityId: request.documentId,
            matterId: request.matterId,
            metadata: {
                requestId: request._id,
                actionType: request.actionType,
                reviewedByName: reviewerName,
                reviewNote,
            },
        });
        return {
            message: 'Alteration request rejected. The document remains unchanged.',
            request,
        };
    }
    async cancelAlterationRequest(requestId, headerRole, headerId, headerEmail, headerName) {
        if (!mongoose_2.Types.ObjectId.isValid(requestId)) {
            throw new common_1.BadRequestException('Invalid alteration request ID.');
        }
        const request = await this.alterationRequestModel.findById(requestId).exec();
        if (!request) {
            throw new common_1.NotFoundException(`Alteration request ${requestId} not found.`);
        }
        if (request.status !== 'pending') {
            throw new common_1.BadRequestException(`Cannot cancel a request that is already ${request.status}.`);
        }
        const isOwner = (headerId && request.requestedById?.toString() === headerId) ||
            (headerEmail &&
                request.requestedByEmail?.toLowerCase() === headerEmail.toLowerCase()) ||
            (headerName && request.requestedByName === headerName);
        if (!this.isAdminRole(headerRole) && !isOwner) {
            throw new common_1.ForbiddenException('You can only cancel your own pending alteration requests.');
        }
        request.status = 'cancelled';
        request.reviewedAt = new Date();
        request.reviewNote = 'Cancelled by requester.';
        await request.save();
        return { message: 'Alteration request cancelled.', request };
    }
    async createAlterationRequest(id, file, body, headerRole, headerId, headerEmail, headerName) {
        const actionType = body?.actionType || (file ? 'replace_file' : 'edit');
        return await this.createAlterationRequestInternal({
            documentId: id,
            actionType,
            body,
            file,
            headerRole,
            headerId,
            headerEmail,
            headerName,
        });
    }
    async create(createDto, headerRole, headerId, headerEmail, headerName) {
        const role = createDto.userRole || headerRole;
        if (role === 'lawyer') {
            const targetMatterId = createDto.matterId;
            if (!targetMatterId) {
                throw new common_1.BadRequestException('Matter reference is required for lawyer document uploads.');
            }
            const { identifiers } = await this.resolveLawyerAssignedMatters(headerId, headerEmail, headerName);
            const isAssigned = identifiers.some(i => i.toString() === targetMatterId.toString());
            if (!isAssigned) {
                throw new common_1.ForbiddenException('Access denied: You can only upload documents to cases assigned to you.');
            }
        }
        const rawFilingDate = createDto?.filingdate || createDto?.filing_date || createDto?.filingDate;
        const parsedFilingDate = this.parseFilingDate(rawFilingDate);
        const normalizedDto = {
            ...createDto,
            category: this.normalizeCategory(createDto.category),
            ...(parsedFilingDate ? { filingdate: parsedFilingDate } : {}),
        };
        const created = new this.documentModel(normalizedDto);
        return await created.save();
    }
    async findAll(req, headerRole, headerId, headerEmail, headerName) {
        const authUser = req?.user;
        const effectiveRole = (0, request_context_1.normalizeRole)(authUser?.role || headerRole);
        const effectiveId = authUser?.userId || headerId;
        const effectiveEmail = authUser?.email || headerEmail;
        if ((0, request_context_1.isClientRole)(effectiveRole)) {
            const cid = authUser?.clientId || authUser?.userId;
            const candidates = [cid];
            if (cid && mongoose_2.Types.ObjectId.isValid(cid))
                candidates.push(new mongoose_2.Types.ObjectId(cid));
            const clientMatters = await this.matterModel
                .find({ clientId: { $in: candidates }, publicationState: { $ne: 'internal_stalwart' } })
                .select('_id matterNumber')
                .exec();
            const matterKeys = clientMatters.flatMap(m => [m._id, String(m._id), m.matterNumber]).filter(Boolean);
            return await this.documentModel
                .find({
                $or: [
                    { clientId: { $in: candidates } },
                    ...(matterKeys.length > 0 ? [{ matterId: { $in: matterKeys } }] : []),
                ],
                publicationState: { $nin: ['internal_stalwart', 'joint_legal_team'] },
            })
                .sort({ createdAt: -1, filingdate: -1, _id: -1 })
                .exec();
        }
        if ((0, request_context_1.isExternalRole)(effectiveRole)) {
            const assignedIds = (authUser?.assignedMatterIds || [])
                .filter((id) => mongoose_2.Types.ObjectId.isValid(id))
                .map((id) => new mongoose_2.Types.ObjectId(id));
            if (assignedIds.length === 0)
                return [];
            const matterDocs = await this.matterModel
                .find({ _id: { $in: assignedIds }, publicationState: { $in: ['joint_legal_team', 'client_published'] } })
                .select('_id matterNumber')
                .exec();
            const keys = matterDocs.flatMap(m => [m._id, String(m._id), m.matterNumber]).filter(Boolean);
            if (keys.length === 0)
                return [];
            return await this.documentModel
                .find({ matterId: { $in: keys } })
                .sort({ createdAt: -1, filingdate: -1, _id: -1 })
                .exec();
        }
        if (effectiveRole === 'lawyer') {
            const { identifiers } = await this.resolveLawyerAssignedMatters(effectiveId, effectiveEmail, headerName);
            if (identifiers.length === 0) {
                return [];
            }
            return await this.documentModel
                .find({
                matterId: { $in: identifiers },
            })
                .sort({ createdAt: -1, filingdate: -1, _id: -1 })
                .exec();
        }
        return await this.documentModel
            .find()
            .sort({ createdAt: -1, filingdate: -1, _id: -1 })
            .exec();
    }
    async findOne(id, req, headerRole, headerId, headerEmail, headerName) {
        const doc = await this.documentModel.findById(id).exec();
        if (!doc) {
            throw new common_1.NotFoundException(`Document ${id} not found`);
        }
        const authUser = req?.user;
        const effectiveRole = (0, request_context_1.normalizeRole)(authUser?.role || headerRole);
        const effectiveId = authUser?.userId || headerId;
        const effectiveEmail = authUser?.email || headerEmail;
        if ((0, request_context_1.isClientRole)(effectiveRole)) {
            const cid = authUser?.clientId || authUser?.userId;
            const matter = doc.matterId ? await this.matterModel.findById(doc.matterId).exec() : null;
            const matchesClient = (doc.clientId && String(doc.clientId) === String(cid)) ||
                (matter && String(matter.clientId) === String(cid) && matter.publicationState !== 'internal_stalwart');
            if (!matchesClient) {
                throw new common_1.ForbiddenException('Access denied: Document does not belong to your account.');
            }
        }
        if ((0, request_context_1.isExternalRole)(effectiveRole)) {
            const assigned = (authUser?.assignedMatterIds || []).map(String);
            if (!doc.matterId || !assigned.includes(String(doc.matterId))) {
                throw new common_1.ForbiddenException('Access denied: Document is outside your assigned engagement scope.');
            }
        }
        if (effectiveRole === 'lawyer') {
            const { identifiers } = await this.resolveLawyerAssignedMatters(effectiveId, effectiveEmail, headerName);
            const docMatterId = doc.matterId?.toString();
            const hasAccess = identifiers.some(i => i.toString() === docMatterId);
            if (!hasAccess) {
                throw new common_1.ForbiddenException('Access denied: You are only permitted to view documents from your assigned cases.');
            }
        }
        return doc;
    }
    async reviewDocument(id, body, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('Permission denied.');
        }
        const doc = await this.documentModel.findById(id).exec();
        if (!doc)
            throw new common_1.NotFoundException('Document not found.');
        doc.reviewStatus = body.reviewStatus;
        if (body.comment) {
            doc.comments = [
                ...(doc.comments || []),
                { author: req?.user?.email || 'Reviewer', comment: body.comment, createdAt: new Date() },
            ];
        }
        return doc.save();
    }
    async addComment(id, body, req) {
        const doc = await this.documentModel.findById(id).exec();
        if (!doc)
            throw new common_1.NotFoundException('Document not found.');
        doc.comments = [
            ...(doc.comments || []),
            { author: req?.user?.email || 'User', comment: body.comment, createdAt: new Date() },
        ];
        return doc.save();
    }
    async publishDocument(id, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if (!this.isAdminRole(role) && role !== 'lawyer') {
            throw new common_1.ForbiddenException('Only Lead Counsel or Administrators can publish documents to clients.');
        }
        return this.documentModel
            .findByIdAndUpdate(id, {
            publicationState: 'client_published',
            reviewStatus: 'approved_for_circulation',
            publishedAt: new Date(),
            publishedBy: req?.user?.email || 'Lead Counsel',
        }, { new: true })
            .exec();
    }
    async acknowledgeDocument(id) {
        return this.documentModel
            .findByIdAndUpdate(id, { clientAcknowledgedAt: new Date() }, { new: true })
            .exec();
    }
    async bulkUpdateCategory(body, headerRole, headerId, headerEmail, headerName) {
        const role = body?.userRole || headerRole;
        if (!this.isAdminRole(role)) {
            throw new common_1.ForbiddenException('Only Administrators have permission to bulk move documents across categories.');
        }
        const rawIds = Array.isArray(body?.documentIds) ? body.documentIds : [];
        const validIds = Array.from(new Set(rawIds))
            .filter(id => mongoose_2.Types.ObjectId.isValid(id))
            .map(id => new mongoose_2.Types.ObjectId(id));
        if (validIds.length === 0) {
            throw new common_1.BadRequestException('Select at least one document to move.');
        }
        const nextCategory = this.normalizeCategory(body?.category);
        const result = await this.documentModel
            .updateMany({ _id: { $in: validIds } }, { $set: { category: nextCategory } })
            .exec();
        await this.writeAuditLog({
            headerId,
            headerEmail,
            action: 'DOCUMENT_CATEGORY_BULK_MOVED',
            metadata: {
                documentIds: validIds.map(v => v.toString()),
                count: result.modifiedCount || validIds.length,
                newCategory: nextCategory,
                movedBy: headerName || headerEmail || 'Administrator',
                reason: (body?.reason || '').toString().trim() || `Bulk moved to ${nextCategory}`,
            },
        });
        return {
            message: `Moved ${validIds.length} ${validIds.length === 1 ? 'document' : 'documents'} to "${nextCategory}".`,
            modifiedCount: result.modifiedCount || 0,
            category: nextCategory,
        };
    }
    async updateCategory(id, body, headerRole, headerId, headerEmail, headerName) {
        if (!mongoose_2.Types.ObjectId.isValid(id)) {
            throw new common_1.BadRequestException('Invalid document identifier.');
        }
        const role = body?.userRole || headerRole;
        const nextCategory = this.normalizeCategory(body?.category);
        if (!this.isAdminRole(role)) {
            return await this.createAlterationRequestInternal({
                documentId: id,
                actionType: 'edit',
                body: {
                    category: nextCategory,
                    reason: (body?.reason || '').toString().trim() ||
                        `Requesting category correction to "${nextCategory}"`,
                },
                headerRole,
                headerId,
                headerEmail,
                headerName,
            });
        }
        const doc = await this.documentModel.findById(id).exec();
        if (!doc) {
            throw new common_1.NotFoundException(`Document ${id} not found`);
        }
        const previousCategory = doc.category || 'Court Processes';
        doc.category = nextCategory;
        const updated = await doc.save();
        await this.writeAuditLog({
            headerId,
            headerEmail,
            action: 'DOCUMENT_CATEGORY_CORRECTED',
            entityId: doc._id,
            matterId: doc.matterId,
            metadata: {
                documentNumber: doc.documentNumber,
                documentName: doc.name,
                previousCategory,
                newCategory: nextCategory,
                correctedBy: headerName || headerEmail || 'Administrator',
                reason: body?.reason || 'Category corrected by Administrator',
            },
        });
        return {
            message: `Document category updated from "${previousCategory}" to "${nextCategory}".`,
            document: updated,
            requiresApproval: false,
        };
    }
    async update(id, updateDto, headerRole, headerId, headerEmail, headerName) {
        return await this.createAlterationRequestInternal({
            documentId: id,
            actionType: 'edit',
            body: {
                ...updateDto,
                reason: (updateDto?.reason || '').toString().trim() ||
                    'Document edit requested',
            },
            headerRole,
            headerId,
            headerEmail,
            headerName,
        });
    }
    async remove(id, body, headerRole, headerId, headerEmail, headerName) {
        return await this.createAlterationRequestInternal({
            documentId: id,
            actionType: 'delete',
            body: {
                ...(body || {}),
                reason: (body?.reason || '').toString().trim() ||
                    'Document deletion requested',
            },
            headerRole,
            headerId,
            headerEmail,
            headerName,
        });
    }
};
exports.DocumentsController = DocumentsController;
__decorate([
    (0, common_1.Post)('upload'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', DOCUMENT_UPLOAD_OPTIONS)),
    __param(0, (0, common_1.UploadedFile)()),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __param(3, (0, common_1.Headers)('x-user-id')),
    __param(4, (0, common_1.Headers)('x-user-email')),
    __param(5, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "uploadFile", null);
__decorate([
    (0, common_1.Get)('serve/:filename'),
    __param(0, (0, common_1.Param)('filename')),
    __param(1, (0, common_1.Req)()),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "serveFile", null);
__decorate([
    (0, common_1.Get)('alteration-requests'),
    __param(0, (0, common_1.Query)('status')),
    __param(1, (0, common_1.Query)('documentId')),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __param(3, (0, common_1.Headers)('x-user-id')),
    __param(4, (0, common_1.Headers)('x-user-email')),
    __param(5, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "listAlterationRequests", null);
__decorate([
    (0, common_1.Get)('alteration-requests/pending-count'),
    __param(0, (0, common_1.Headers)('x-user-role')),
    __param(1, (0, common_1.Headers)('x-user-id')),
    __param(2, (0, common_1.Headers)('x-user-email')),
    __param(3, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "getPendingAlterationCount", null);
__decorate([
    (0, common_1.Patch)('alteration-requests/:requestId/approve'),
    __param(0, (0, common_1.Param)('requestId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __param(3, (0, common_1.Headers)('x-user-id')),
    __param(4, (0, common_1.Headers)('x-user-email')),
    __param(5, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "approveAlterationRequest", null);
__decorate([
    (0, common_1.Patch)('alteration-requests/:requestId/reject'),
    __param(0, (0, common_1.Param)('requestId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __param(3, (0, common_1.Headers)('x-user-id')),
    __param(4, (0, common_1.Headers)('x-user-email')),
    __param(5, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "rejectAlterationRequest", null);
__decorate([
    (0, common_1.Patch)('alteration-requests/:requestId/cancel'),
    __param(0, (0, common_1.Param)('requestId')),
    __param(1, (0, common_1.Headers)('x-user-role')),
    __param(2, (0, common_1.Headers)('x-user-id')),
    __param(3, (0, common_1.Headers)('x-user-email')),
    __param(4, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "cancelAlterationRequest", null);
__decorate([
    (0, common_1.Post)(':id/alteration-requests'),
    (0, common_1.UseInterceptors)((0, platform_express_1.FileInterceptor)('file', DOCUMENT_UPLOAD_OPTIONS)),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.UploadedFile)()),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, common_1.Headers)('x-user-role')),
    __param(4, (0, common_1.Headers)('x-user-id')),
    __param(5, (0, common_1.Headers)('x-user-email')),
    __param(6, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "createAlterationRequest", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('x-user-role')),
    __param(2, (0, common_1.Headers)('x-user-id')),
    __param(3, (0, common_1.Headers)('x-user-email')),
    __param(4, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "create", null);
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
], DocumentsController.prototype, "findAll", null);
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
], DocumentsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Post)(':id/review'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "reviewDocument", null);
__decorate([
    (0, common_1.Post)(':id/comments'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "addComment", null);
__decorate([
    (0, common_1.Post)(':id/publish'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Req)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "publishDocument", null);
__decorate([
    (0, common_1.Post)(':id/acknowledge'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "acknowledgeDocument", null);
__decorate([
    (0, common_1.Patch)('bulk-category'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Headers)('x-user-role')),
    __param(2, (0, common_1.Headers)('x-user-id')),
    __param(3, (0, common_1.Headers)('x-user-email')),
    __param(4, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "bulkUpdateCategory", null);
__decorate([
    (0, common_1.Patch)(':id/category'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __param(3, (0, common_1.Headers)('x-user-id')),
    __param(4, (0, common_1.Headers)('x-user-email')),
    __param(5, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "updateCategory", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-user-role')),
    __param(3, (0, common_1.Headers)('x-user-id')),
    __param(4, (0, common_1.Headers)('x-user-email')),
    __param(5, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String, String, String]),
    __metadata("design:returntype", Promise)
], DocumentsController.prototype, "update", null);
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
], DocumentsController.prototype, "remove", null);
exports.DocumentsController = DocumentsController = __decorate([
    (0, common_1.Controller)('api/v1/documents'),
    __param(0, (0, mongoose_1.InjectModel)(document_schema_1.AppDocument.name)),
    __param(1, (0, mongoose_1.InjectModel)(document_alteration_request_schema_1.DocumentAlterationRequest.name)),
    __param(2, (0, mongoose_1.InjectModel)(matter_schema_1.Matter.name)),
    __param(3, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(4, (0, mongoose_1.InjectModel)(auditlog_schema_1.AuditLog.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], DocumentsController);
//# sourceMappingURL=documents.controller.js.map