import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Headers,
    Query,
    ForbiddenException,
    NotFoundException,
    BadRequestException,
    UseInterceptors,
    UploadedFile,
    Res,
    Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AppDocument, DOCUMENT_CATEGORIES, type DocumentCategory } from './schemas/document.schema';
import {
    DocumentAlterationRequest,
    DocumentAlterationType,
} from './schemas/document-alteration-request.schema';
import { Matter } from '../matters/schemas/matter.schema';
import { User } from '../users/schemas/user.schema';
import { AuditLog } from '../audit/schemas/auditlog.schema';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { Response } from 'express';
import { isClientRole, isExternalRole, normalizeRole } from '../auth/request-context';

const DOCUMENT_UPLOAD_OPTIONS = {
    storage: diskStorage({
        destination: './uploads/documents',
        filename: (req, file, cb) => {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
            const ext = extname(file.originalname);
            cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
    }),
    limits: {
        fileSize: 50 * 1024 * 1024, // 50MB (generous headroom for 20MB files)
        fieldSize: 50 * 1024 * 1024,
    },
};

@Controller('api/v1/documents')
export class DocumentsController {
    constructor(
        @InjectModel(AppDocument.name) private documentModel: Model<AppDocument>,
        @InjectModel(DocumentAlterationRequest.name)
        private alterationRequestModel: Model<DocumentAlterationRequest>,
        @InjectModel(Matter.name) private matterModel: Model<Matter>,
        @InjectModel(User.name) private userModel: Model<User>,
        @InjectModel(AuditLog.name) private auditLogModel: Model<AuditLog>,
    ) { }

    private isAdminRole(role?: string): boolean {
        const normalized = (role || '').toLowerCase().trim();
        return [
            'super_admin',
            'superadmin',
            'admin',
            'managing_partner',
            'exec_secretary',
        ].includes(normalized);
    }

    private normalizeCategory(category?: string): DocumentCategory {
        const raw = (category || '').trim();
        if (!raw) return 'Court Processes';

        const exact = DOCUMENT_CATEGORIES.find(
            c => c.toLowerCase() === raw.toLowerCase(),
        );
        if (exact) return exact;

        const lower = raw.toLowerCase();
        if (lower.includes('exhibit') || lower.includes('evidence')) return 'Exhibits';
        if (lower.includes('judgement') || lower.includes('judgment')) return 'Judgement';
        if (lower.includes('ruling')) return 'Ruling';
        if (lower.includes('agreement') || lower.includes('contract')) return 'Agreements';
        if (lower.includes('letter') || lower.includes('correspondence')) return 'Letter';
        if (lower.includes('petition')) return 'Petition';
        if (lower.includes('affidavit')) return 'Affidavit';
        if (lower.includes('pleading')) return 'Court Pleadings';
        if (lower.includes('deed')) return 'Deed';
        if (lower === 'will' || lower.includes('testament')) return 'Will';
        if (lower.includes('trust')) return 'Trust';
        if (lower.includes('business')) return 'Business Documents';
        if (lower.includes('general')) return 'General Documents';
        if (lower.includes('other')) return 'Others';
        return 'Court Processes';
    }

    private parseFilingDate(raw?: any): Date | undefined {
        if (raw === undefined || raw === null || String(raw).trim() === '') {
            return undefined;
        }
        const parsed = new Date(raw);
        if (Number.isNaN(parsed.getTime())) {
            throw new BadRequestException('Invalid filing date format.');
        }
        return parsed;
    }

    private async writeAuditLog(params: {
        headerId?: string;
        headerEmail?: string;
        action: string;
        entityId?: Types.ObjectId;
        matterId?: Types.ObjectId;
        metadata?: Record<string, any>;
    }) {
        try {
            let userObjectId: Types.ObjectId | undefined;
            if (params.headerId && Types.ObjectId.isValid(params.headerId)) {
                userObjectId = new Types.ObjectId(params.headerId);
            } else if (params.headerEmail) {
                const user = await this.userModel
                    .findOne({ email: params.headerEmail.toLowerCase() })
                    .exec();
                if (user?._id) {
                    userObjectId = user._id as Types.ObjectId;
                }
            }
            if (!userObjectId) return;

            await this.auditLogModel.create({
                userId: userObjectId,
                action: params.action,
                entityType: 'AppDocument',
                entityId: params.entityId,
                matterId: params.matterId,
                metadata: params.metadata || {},
            });
        } catch {
            // Audit logging should never break primary workflow
        }
    }

    private async resolveLawyerUserIds(
        headerId?: string,
        headerEmail?: string,
        headerName?: string,
    ): Promise<Types.ObjectId[]> {
        const ids: Types.ObjectId[] = [];
        if (headerId && Types.ObjectId.isValid(headerId)) {
            ids.push(new Types.ObjectId(headerId));
        }
        if (headerEmail) {
            const userByEmail = await this.userModel
                .findOne({ email: headerEmail.toLowerCase() })
                .exec();
            if (userByEmail && !ids.some(i => i.equals(userByEmail._id as Types.ObjectId))) {
                ids.push(userByEmail._id as Types.ObjectId);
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
            if (userByName && !ids.some(i => i.equals(userByName._id as Types.ObjectId))) {
                ids.push(userByName._id as Types.ObjectId);
            }
        }
        return ids;
    }

    private async resolveLawyerAssignedMatters(
        headerId?: string,
        headerEmail?: string,
        headerName?: string,
    ) {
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

        const identifiers: (string | Types.ObjectId)[] = [];
        for (const m of matters) {
            identifiers.push(m._id);
            identifiers.push(m._id.toString());
            if (m.matterNumber) {
                identifiers.push(m.matterNumber);
            }
        }
        return { matters, identifiers };
    }

    private async createAlterationRequestInternal(params: {
        documentId: string;
        actionType: DocumentAlterationType;
        body: any;
        file?: any;
        headerRole?: string;
        headerId?: string;
        headerEmail?: string;
        headerName?: string;
    }) {
        const { documentId, body, file, headerRole, headerId, headerEmail, headerName } = params;

        if (!Types.ObjectId.isValid(documentId)) {
            throw new BadRequestException('Invalid document identifier.');
        }

        const doc = await this.documentModel.findById(documentId).exec();
        if (!doc) {
            throw new NotFoundException(`Document ${documentId} not found`);
        }

        const requesterRole = (body?.requestedByRole || body?.userRole || headerRole || 'lawyer')
            .toString()
            .trim();
        const requesterName = (body?.requestedByName || headerName || headerEmail || 'Staff Member')
            .toString()
            .trim();
        const requesterEmail = (body?.requestedByEmail || headerEmail || '').toString().trim();

        if (requesterRole.toLowerCase() === 'lawyer') {
            const { identifiers } = await this.resolveLawyerAssignedMatters(
                headerId,
                headerEmail,
                headerName,
            );
            const docMatterId = doc.matterId?.toString();
            if (docMatterId && !identifiers.some(i => i.toString() === docMatterId)) {
                throw new ForbiddenException(
                    'Access denied: You can only request alterations on documents in cases assigned to you.',
                );
            }
        }

        const actionType: DocumentAlterationType = ['edit', 'delete', 'replace_file', 'other'].includes(
            params.actionType,
        )
            ? params.actionType
            : 'edit';

        const reason = (body?.reason || '').toString().trim();
        if (!reason) {
            throw new BadRequestException(
                'A reason is required when submitting a document alteration request.',
            );
        }

        const proposedChanges: Record<string, any> = {};
        const previousValues: Record<string, any> = {};

        // Parse proposedChanges if sent as a JSON string in multipart/form-data
        let rawChanges: Record<string, any> = body || {};
        if (typeof body?.proposedChanges === 'string') {
            try {
                rawChanges = { ...body, ...JSON.parse(body.proposedChanges) };
            } catch {
                throw new BadRequestException('Invalid proposedChanges payload.');
            }
        } else if (body?.proposedChanges && typeof body.proposedChanges === 'object') {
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

            const rawFilingDate =
                rawChanges.filingdate ?? rawChanges.filing_date ?? rawChanges.filingDate;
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

            if (
                rawChanges.confidentiality !== undefined &&
                String(rawChanges.confidentiality).trim() !== ''
            ) {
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
                    proposedChanges.matterId = Types.ObjectId.isValid(nextMatterId)
                        ? new Types.ObjectId(nextMatterId)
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
                throw new BadRequestException(
                    'A replacement file attachment is required for a file replacement request.',
                );
            }

            if (actionType === 'edit' && Object.keys(proposedChanges).length === 0) {
                throw new BadRequestException(
                    'Please specify at least one change to request an edit.',
                );
            }

            if (actionType === 'other' && rawChanges.alterationDetails) {
                proposedChanges.alterationDetails = String(rawChanges.alterationDetails).trim();
            }
        } else {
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
            requestedById:
                headerId && Types.ObjectId.isValid(headerId)
                    ? new Types.ObjectId(headerId)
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
            entityId: doc._id as Types.ObjectId,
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
            message:
                'Alteration request submitted successfully. Changes will take effect once approved by an Administrator.',
            request: saved,
        };
    }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file', DOCUMENT_UPLOAD_OPTIONS))
    async uploadFile(
        @UploadedFile() file: any,
        @Body() body: any,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        if (!file) {
            throw new BadRequestException('Physical file attachment is required.');
        }

        const role = body.userRole || headerRole;
        if (role === 'lawyer') {
            const targetMatterId = body.matterId;
            if (!targetMatterId) {
                throw new BadRequestException(
                    'Matter reference is required for lawyer document uploads.',
                );
            }
            const { identifiers } = await this.resolveLawyerAssignedMatters(
                headerId,
                headerEmail,
                headerName,
            );
            const isAssigned = identifiers.some(
                i => i.toString() === targetMatterId.toString(),
            );
            if (!isAssigned) {
                throw new ForbiddenException(
                    'Access denied: You can only upload documents to cases assigned to you.',
                );
            }
        }

        const rawFilingDate = body?.filingdate || body?.filing_date || body?.filingDate;
        const parsedFilingDate = this.parseFilingDate(rawFilingDate);

        const isExternalUploader = isExternalRole(normalizeRole(body?.userRole));
        const defaultPubState =
            body?.workstreamId || isExternalUploader ? 'internal_stalwart' : 'client_published';

        const createDto = {
            ...body,
            category: this.normalizeCategory(body.category),
            originalFileName: file.originalname,
            fileUrl: `/api/v1/documents/serve/${file.filename}`,
            uploadedBy:
                headerId && Types.ObjectId.isValid(headerId)
                    ? new Types.ObjectId(headerId)
                    : undefined,
            workstreamId:
                body?.workstreamId && Types.ObjectId.isValid(body.workstreamId)
                    ? new Types.ObjectId(body.workstreamId)
                    : undefined,
            authorOrgId:
                body?.authorOrgId && Types.ObjectId.isValid(body.authorOrgId)
                    ? new Types.ObjectId(body.authorOrgId)
                    : undefined,
            publicationState: isExternalUploader
                ? 'joint_legal_team'
                : body?.publicationState || defaultPubState,
            filingdate: parsedFilingDate,
        };
        const created = new this.documentModel(createDto);
        return await created.save();
    }

    @Get('serve/:filename')
    async serveFile(@Param('filename') filename: string, @Req() req: any, @Res() res: Response) {
        const authUser = req?.user;
        const role = normalizeRole(authUser?.role);

        if (isClientRole(role) || isExternalRole(role) || role === 'lawyer') {
            const doc = await this.documentModel
                .findOne({ fileUrl: { $regex: `${filename.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$` } })
                .exec();
            if (doc && doc.matterId) {
                const matter = await this.matterModel.findById(doc.matterId).exec();
                if (isClientRole(role)) {
                    const cid = authUser?.clientId || authUser?.userId;
                    if (!matter || String(matter.clientId) !== String(cid) || matter.publicationState === 'internal_stalwart') {
                        throw new ForbiddenException('Access denied: You are not permitted to download this document.');
                    }
                } else if (isExternalRole(role)) {
                    const assigned = (authUser?.assignedMatterIds || []).map(String);
                    if (!matter || !assigned.includes(String(matter._id)) || matter.publicationState === 'internal_stalwart') {
                        throw new ForbiddenException('Access denied: Document is outside your assigned engagement scope.');
                    }
                } else if (role === 'lawyer') {
                    const { identifiers } = await this.resolveLawyerAssignedMatters(authUser?.userId, authUser?.email);
                    if (!identifiers.some(i => i.toString() === String(doc.matterId))) {
                        throw new ForbiddenException('Access denied: Document is not on your assigned matters.');
                    }
                }
            }
        }

        const ext = extname(filename).toLowerCase();
        let contentType = 'application/octet-stream';
        if (ext === '.pdf') contentType = 'application/pdf';
        else if (ext === '.docx' || ext === '.doc')
            contentType =
                'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        else if (ext === '.png') contentType = 'image/png';
        else if (ext === '.jpg' || ext === '.jpeg') contentType = 'image/jpeg';

        return res.sendFile(filename, {
            root: './uploads/documents',
            headers: {
                'Content-Type': contentType,
                'Content-Disposition': `inline; filename="${filename}"`,
            },
        });
    }

    // ── Document Alteration Requests & Admin Approval Workflow ───────────────

    @Get('alteration-requests')
    async listAlterationRequests(
        @Query('status') status?: string,
        @Query('documentId') documentId?: string,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        const filter: Record<string, any> = {};

        if (status && status !== 'all') {
            filter.status = status;
        }
        if (documentId && Types.ObjectId.isValid(documentId)) {
            filter.documentId = new Types.ObjectId(documentId);
        }

        // Non-admins only see requests they submitted or requests on their assigned matters
        if (headerRole && !this.isAdminRole(headerRole)) {
            const orClauses: any[] = [];
            if (headerId && Types.ObjectId.isValid(headerId)) {
                orClauses.push({ requestedById: new Types.ObjectId(headerId) });
            }
            if (headerEmail) {
                orClauses.push({ requestedByEmail: headerEmail });
            }
            if (headerName) {
                orClauses.push({ requestedByName: headerName });
            }
            if (headerRole.toLowerCase() === 'lawyer') {
                const { identifiers } = await this.resolveLawyerAssignedMatters(
                    headerId,
                    headerEmail,
                    headerName,
                );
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

    @Get('alteration-requests/pending-count')
    async getPendingAlterationCount(
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        const list = await this.listAlterationRequests(
            'pending',
            undefined,
            headerRole,
            headerId,
            headerEmail,
            headerName,
        );
        return { count: list.length };
    }

    @Patch('alteration-requests/:requestId/approve')
    async approveAlterationRequest(
        @Param('requestId') requestId: string,
        @Body() body: any,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        const role = body?.role || headerRole;
        if (!this.isAdminRole(role)) {
            throw new ForbiddenException(
                'Only Administrators have permission to approve document alteration requests.',
            );
        }

        if (!Types.ObjectId.isValid(requestId)) {
            throw new BadRequestException('Invalid alteration request ID.');
        }

        const request = await this.alterationRequestModel.findById(requestId).exec();
        if (!request) {
            throw new NotFoundException(`Alteration request ${requestId} not found.`);
        }
        if (request.status !== 'pending') {
            throw new BadRequestException(
                `This alteration request has already been ${request.status}.`,
            );
        }

        const doc = await this.documentModel.findById(request.documentId).exec();
        if (!doc) {
            throw new NotFoundException(
                'Target document no longer exists in the vault.',
            );
        }

        const reviewerName = (body?.reviewedByName || headerName || headerEmail || 'Administrator')
            .toString()
            .trim();
        const reviewNote = body?.reviewNote ? String(body.reviewNote).trim() : undefined;

        let resultingDocument: AppDocument | null = doc;

        if (request.actionType === 'delete') {
            await this.documentModel.findByIdAndDelete(doc._id).exec();
            resultingDocument = null;

            // Cancel any other pending requests targeting this now-deleted document
            await this.alterationRequestModel
                .updateMany(
                    {
                        documentId: doc._id,
                        _id: { $ne: request._id },
                        status: 'pending',
                    },
                    {
                        status: 'cancelled',
                        reviewedByName: reviewerName,
                        reviewedByRole: role,
                        reviewedAt: new Date(),
                        reviewNote: 'Auto-cancelled because the target document was deleted.',
                    },
                )
                .exec();
        } else {
            const changes = request.proposedChanges || {};
            const updatePayload: Record<string, any> = {};

            if (changes.name !== undefined) updatePayload.name = changes.name;
            if (changes.category !== undefined) {
                updatePayload.category = this.normalizeCategory(changes.category);
            }
            if (changes.filingdate !== undefined) {
                updatePayload.filingdate = this.parseFilingDate(changes.filingdate);
            }
            if (changes.description !== undefined) {
                updatePayload.description = changes.description;
            }
            if (changes.status !== undefined) updatePayload.status = changes.status;
            if (changes.confidentiality !== undefined) {
                updatePayload.confidentiality = changes.confidentiality;
            }
            if (changes.matterId !== undefined) {
                updatePayload.matterId = Types.ObjectId.isValid(changes.matterId)
                    ? new Types.ObjectId(changes.matterId)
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
            headerId && Types.ObjectId.isValid(headerId)
                ? new Types.ObjectId(headerId)
                : undefined;
        request.reviewedByName = reviewerName;
        request.reviewedByRole = role;
        request.reviewedAt = new Date();
        if (reviewNote) request.reviewNote = reviewNote;
        await request.save();

        await this.writeAuditLog({
            headerId,
            headerEmail,
            action: `DOCUMENT_ALTERATION_APPROVED_${request.actionType.toUpperCase()}`,
            entityId: doc._id as Types.ObjectId,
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

    @Patch('alteration-requests/:requestId/reject')
    async rejectAlterationRequest(
        @Param('requestId') requestId: string,
        @Body() body: any,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        const role = body?.role || headerRole;
        if (!this.isAdminRole(role)) {
            throw new ForbiddenException(
                'Only Administrators have permission to reject document alteration requests.',
            );
        }

        if (!Types.ObjectId.isValid(requestId)) {
            throw new BadRequestException('Invalid alteration request ID.');
        }

        const request = await this.alterationRequestModel.findById(requestId).exec();
        if (!request) {
            throw new NotFoundException(`Alteration request ${requestId} not found.`);
        }
        if (request.status !== 'pending') {
            throw new BadRequestException(
                `This alteration request has already been ${request.status}.`,
            );
        }

        const reviewerName = (body?.reviewedByName || headerName || headerEmail || 'Administrator')
            .toString()
            .trim();
        const reviewNote =
            (body?.reason || body?.reviewNote || '').toString().trim() ||
            'Rejected by administration review.';

        request.status = 'rejected';
        request.reviewedById =
            headerId && Types.ObjectId.isValid(headerId)
                ? new Types.ObjectId(headerId)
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

    @Patch('alteration-requests/:requestId/cancel')
    async cancelAlterationRequest(
        @Param('requestId') requestId: string,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        if (!Types.ObjectId.isValid(requestId)) {
            throw new BadRequestException('Invalid alteration request ID.');
        }
        const request = await this.alterationRequestModel.findById(requestId).exec();
        if (!request) {
            throw new NotFoundException(`Alteration request ${requestId} not found.`);
        }
        if (request.status !== 'pending') {
            throw new BadRequestException(
                `Cannot cancel a request that is already ${request.status}.`,
            );
        }

        const isOwner =
            (headerId && request.requestedById?.toString() === headerId) ||
            (headerEmail &&
                request.requestedByEmail?.toLowerCase() === headerEmail.toLowerCase()) ||
            (headerName && request.requestedByName === headerName);

        if (!this.isAdminRole(headerRole) && !isOwner) {
            throw new ForbiddenException(
                'You can only cancel your own pending alteration requests.',
            );
        }

        request.status = 'cancelled';
        request.reviewedAt = new Date();
        request.reviewNote = 'Cancelled by requester.';
        await request.save();

        return { message: 'Alteration request cancelled.', request };
    }

    @Post(':id/alteration-requests')
    @UseInterceptors(FileInterceptor('file', DOCUMENT_UPLOAD_OPTIONS))
    async createAlterationRequest(
        @Param('id') id: string,
        @UploadedFile() file: any,
        @Body() body: any,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        const actionType: DocumentAlterationType =
            body?.actionType || (file ? 'replace_file' : 'edit');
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

    @Post()
    async create(
        @Body() createDto: any,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        const role = createDto.userRole || headerRole;
        if (role === 'lawyer') {
            const targetMatterId = createDto.matterId;
            if (!targetMatterId) {
                throw new BadRequestException(
                    'Matter reference is required for lawyer document uploads.',
                );
            }
            const { identifiers } = await this.resolveLawyerAssignedMatters(
                headerId,
                headerEmail,
                headerName,
            );
            const isAssigned = identifiers.some(
                i => i.toString() === targetMatterId.toString(),
            );
            if (!isAssigned) {
                throw new ForbiddenException(
                    'Access denied: You can only upload documents to cases assigned to you.',
                );
            }
        }

        const rawFilingDate =
            createDto?.filingdate || createDto?.filing_date || createDto?.filingDate;
        const parsedFilingDate = this.parseFilingDate(rawFilingDate);

        const normalizedDto = {
            ...createDto,
            category: this.normalizeCategory(createDto.category),
            ...(parsedFilingDate ? { filingdate: parsedFilingDate } : {}),
        };

        const created = new this.documentModel(normalizedDto);
        return await created.save();
    }

    @Get()
    async findAll(
        @Req() req: any,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        const authUser = req?.user;
        const effectiveRole = normalizeRole(authUser?.role || headerRole);
        const effectiveId = authUser?.userId || headerId;
        const effectiveEmail = authUser?.email || headerEmail;

        if (isClientRole(effectiveRole)) {
            const cid = authUser?.clientId || authUser?.userId;
            const candidates: any[] = [cid];
            if (cid && Types.ObjectId.isValid(cid)) candidates.push(new Types.ObjectId(cid));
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

        if (isExternalRole(effectiveRole)) {
            const assignedIds = (authUser?.assignedMatterIds || [])
                .filter((id: string) => Types.ObjectId.isValid(id))
                .map((id: string) => new Types.ObjectId(id));
            if (assignedIds.length === 0) return [];
            const matterDocs = await this.matterModel
                .find({ _id: { $in: assignedIds }, publicationState: { $in: ['joint_legal_team', 'client_published'] } })
                .select('_id matterNumber')
                .exec();
            const keys = matterDocs.flatMap(m => [m._id, String(m._id), m.matterNumber]).filter(Boolean);
            if (keys.length === 0) return [];
            return await this.documentModel
                .find({ matterId: { $in: keys } })
                .sort({ createdAt: -1, filingdate: -1, _id: -1 })
                .exec();
        }

        if (effectiveRole === 'lawyer') {
            const { identifiers } = await this.resolveLawyerAssignedMatters(
                effectiveId,
                effectiveEmail,
                headerName,
            );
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

    @Get(':id')
    async findOne(
        @Param('id') id: string,
        @Req() req: any,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        const doc = await this.documentModel.findById(id).exec();
        if (!doc) {
            throw new NotFoundException(`Document ${id} not found`);
        }
        const authUser = req?.user;
        const effectiveRole = normalizeRole(authUser?.role || headerRole);
        const effectiveId = authUser?.userId || headerId;
        const effectiveEmail = authUser?.email || headerEmail;

        if (isClientRole(effectiveRole)) {
            const cid = authUser?.clientId || authUser?.userId;
            const matter = doc.matterId ? await this.matterModel.findById(doc.matterId).exec() : null;
            const matchesClient =
                (doc.clientId && String(doc.clientId) === String(cid)) ||
                (matter && String(matter.clientId) === String(cid) && matter.publicationState !== 'internal_stalwart');
            if (!matchesClient) {
                throw new ForbiddenException('Access denied: Document does not belong to your account.');
            }
        }
        if (isExternalRole(effectiveRole)) {
            const assigned = (authUser?.assignedMatterIds || []).map(String);
            if (!doc.matterId || !assigned.includes(String(doc.matterId))) {
                throw new ForbiddenException('Access denied: Document is outside your assigned engagement scope.');
            }
        }
        if (effectiveRole === 'lawyer') {
            const { identifiers } = await this.resolveLawyerAssignedMatters(
                effectiveId,
                effectiveEmail,
                headerName,
            );
            const docMatterId = doc.matterId?.toString();
            const hasAccess = identifiers.some(i => i.toString() === docMatterId);
            if (!hasAccess) {
                throw new ForbiddenException(
                    'Access denied: You are only permitted to view documents from your assigned cases.',
                );
            }
        }
        return doc;
    }

    @Post(':id/review')
    async reviewDocument(
        @Param('id') id: string,
        @Body() body: { reviewStatus: string; comment?: string },
        @Req() req: any,
    ) {
        const role = normalizeRole(req?.user?.role);
        if (isClientRole(role) || role === 'auditor') {
            throw new ForbiddenException('Permission denied.');
        }
        const doc = await this.documentModel.findById(id).exec();
        if (!doc) throw new NotFoundException('Document not found.');
        doc.reviewStatus = body.reviewStatus;
        if (body.comment) {
            doc.comments = [
                ...(doc.comments || []),
                { author: req?.user?.email || 'Reviewer', comment: body.comment, createdAt: new Date() },
            ];
        }
        return doc.save();
    }

    @Post(':id/comments')
    async addComment(
        @Param('id') id: string,
        @Body() body: { comment: string },
        @Req() req: any,
    ) {
        const doc = await this.documentModel.findById(id).exec();
        if (!doc) throw new NotFoundException('Document not found.');
        doc.comments = [
            ...(doc.comments || []),
            { author: req?.user?.email || 'User', comment: body.comment, createdAt: new Date() },
        ];
        return doc.save();
    }

    @Post(':id/publish')
    async publishDocument(@Param('id') id: string, @Req() req: any) {
        const role = normalizeRole(req?.user?.role);
        if (!this.isAdminRole(role) && role !== 'lawyer') {
            throw new ForbiddenException('Only Lead Counsel or Administrators can publish documents to clients.');
        }
        return this.documentModel
            .findByIdAndUpdate(
                id,
                {
                    publicationState: 'client_published',
                    reviewStatus: 'approved_for_circulation',
                    publishedAt: new Date(),
                    publishedBy: req?.user?.email || 'Lead Counsel',
                },
                { new: true },
            )
            .exec();
    }

    @Post(':id/acknowledge')
    async acknowledgeDocument(@Param('id') id: string) {
        return this.documentModel
            .findByIdAndUpdate(id, { clientAcknowledgedAt: new Date() }, { new: true })
            .exec();
    }

    // Bulk move multiple uploaded documents to a target category (Administrators only)
    @Patch('bulk-category')
    async bulkUpdateCategory(
        @Body() body: { documentIds: string[]; category: string; reason?: string; userRole?: string },
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        const role = body?.userRole || headerRole;
        if (!this.isAdminRole(role)) {
            throw new ForbiddenException(
                'Only Administrators have permission to bulk move documents across categories.',
            );
        }

        const rawIds = Array.isArray(body?.documentIds) ? body.documentIds : [];
        const validIds = Array.from(new Set(rawIds))
            .filter(id => Types.ObjectId.isValid(id))
            .map(id => new Types.ObjectId(id));

        if (validIds.length === 0) {
            throw new BadRequestException('Select at least one document to move.');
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

    // Direct category correction for Administrators (non-admins are routed through approval)
    @Patch(':id/category')
    async updateCategory(
        @Param('id') id: string,
        @Body() body: { category: string; reason?: string; userRole?: string },
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid document identifier.');
        }

        const role = body?.userRole || headerRole;
        const nextCategory = this.normalizeCategory(body?.category);

        // Non-admins must still go through the Admin approval queue
        if (!this.isAdminRole(role)) {
            return await this.createAlterationRequestInternal({
                documentId: id,
                actionType: 'edit',
                body: {
                    category: nextCategory,
                    reason:
                        (body?.reason || '').toString().trim() ||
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
            throw new NotFoundException(`Document ${id} not found`);
        }

        const previousCategory = doc.category || 'Court Processes';
        doc.category = nextCategory;
        const updated = await doc.save();

        await this.writeAuditLog({
            headerId,
            headerEmail,
            action: 'DOCUMENT_CATEGORY_CORRECTED',
            entityId: doc._id as Types.ObjectId,
            matterId: doc.matterId as Types.ObjectId | undefined,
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

    // All post-upload edits MUST go through admin approval — never mutate directly
    @Patch(':id')
    async update(
        @Param('id') id: string,
        @Body() updateDto: any,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        return await this.createAlterationRequestInternal({
            documentId: id,
            actionType: 'edit',
            body: {
                ...updateDto,
                reason:
                    (updateDto?.reason || '').toString().trim() ||
                    'Document edit requested',
            },
            headerRole,
            headerId,
            headerEmail,
            headerName,
        });
    }

    // All post-upload deletions MUST go through admin approval — never delete directly
    @Delete(':id')
    async remove(
        @Param('id') id: string,
        @Body() body: any,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        return await this.createAlterationRequestInternal({
            documentId: id,
            actionType: 'delete',
            body: {
                ...(body || {}),
                reason:
                    (body?.reason || '').toString().trim() ||
                    'Document deletion requested',
            },
            headerRole,
            headerId,
            headerEmail,
            headerName,
        });
    }
}
