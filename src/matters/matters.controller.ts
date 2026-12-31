import { Controller, Get, Post, Body, Patch, Delete, Param, Headers, Req, ForbiddenException, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Matter } from './schemas/matter.schema';
import { User } from '../users/schemas/user.schema';
import { Client } from '../clients/schemas/client.schema';
import { AppDocument } from '../documents/schemas/document.schema';
import { Invoice } from '../invoices/schemas/invoice.schema';
import { Event } from '../events/schemas/event.schema';
import { Message } from '../communications/schemas/message.schema';
import { AuditLog } from '../audit/schemas/auditlog.schema';
import { isClientRole, isExternalRole, normalizeRole } from '../auth/request-context';

@Controller('api/v1/matters')
export class MattersController {
    constructor(
        @InjectModel(Matter.name) private matterModel: Model<Matter>,
        @InjectModel(User.name) private userModel: Model<User>,
        @InjectModel(Client.name) private clientModel: Model<Client>,
        @InjectModel(AppDocument.name) private documentModel: Model<AppDocument>,
        @InjectModel(Invoice.name) private invoiceModel: Model<Invoice>,
        @InjectModel(Event.name) private eventModel: Model<Event>,
        @InjectModel(Message.name) private messageModel: Model<Message>,
        @InjectModel(AuditLog.name) private auditLogModel: Model<AuditLog>,
    ) { }

    private isAdminRole(role?: string): boolean {
        const normalized = (role || '').toLowerCase().trim();
        return ['super_admin', 'superadmin', 'admin', 'managing_partner', 'exec_secretary'].includes(normalized);
    }

    private isSuperAdminRole(role?: string): boolean {
        const normalized = (role || '').toLowerCase().trim();
        return ['super_admin', 'superadmin', 'managing_partner'].includes(normalized);
    }

    private async resolveLawyerUserIds(headerId?: string, headerEmail?: string, headerName?: string): Promise<Types.ObjectId[]> {
        const ids: Types.ObjectId[] = [];
        if (headerId && Types.ObjectId.isValid(headerId)) {
            ids.push(new Types.ObjectId(headerId));
        }
        if (headerEmail) {
            const userByEmail = await this.userModel.findOne({ email: headerEmail.toLowerCase() }).exec();
            if (userByEmail && !ids.some(i => i.equals(userByEmail._id as Types.ObjectId))) {
                ids.push(userByEmail._id as Types.ObjectId);
            }
        }
        if (headerName && ids.length === 0) {
            const userByName = await this.userModel.findOne({
                $or: [
                    { firstName: { $regex: new RegExp(headerName, 'i') } },
                    { lastName: { $regex: new RegExp(headerName, 'i') } }
                ]
            }).exec();
            if (userByName && !ids.some(i => i.equals(userByName._id as Types.ObjectId))) {
                ids.push(userByName._id as Types.ObjectId);
            }
        }
        return ids;
    }

    @Post()
    async create(
        @Body() createMatterDto: any,
        @Req() req: any,
        @Headers('x-user-role') headerRole?: string
    ) {
        const effectiveRole = normalizeRole(req?.user?.role || headerRole);
        if (effectiveRole === 'lawyer' || isClientRole(effectiveRole) || isExternalRole(effectiveRole) || effectiveRole === 'auditor') {
            throw new ForbiddenException('Only Administrators have permission to register new matters.');
        }
        const payload = { ...createMatterDto };
        if (payload.entityId && Types.ObjectId.isValid(payload.entityId)) {
            payload.entityId = new Types.ObjectId(payload.entityId);
        } else {
            delete payload.entityId;
        }
        if (payload.courtName && !payload.court?.name) {
            payload.court = { ...(payload.court || {}), name: payload.courtName };
        } else if (payload.court?.name && !payload.courtName) {
            payload.courtName = payload.court.name;
        }
        if (payload.suitNumber && !payload.court?.suitNumber) {
            payload.court = { ...(payload.court || {}), suitNumber: payload.suitNumber, caseNumber: payload.suitNumber };
        } else if (payload.court?.suitNumber && !payload.suitNumber) {
            payload.suitNumber = payload.court.suitNumber;
        }
        if (payload.state !== undefined) {
            payload.state = String(payload.state).trim();
            payload.court = { ...(payload.court || {}), location: payload.state };
        } else if (payload.court?.location && !payload.state) {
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

    @Get()
    async findAll(
        @Req() req: any,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string
    ) {
        const authUser = req?.user;
        const effectiveRole = normalizeRole(authUser?.role || headerRole);
        const effectiveId = authUser?.userId || headerId;
        const effectiveEmail = authUser?.email || headerEmail;

        if (isClientRole(effectiveRole)) {
            const clientFilter: any = {
                status: { $not: /^archived$/i },
                publicationState: { $ne: 'internal_stalwart' },
            };
            const cid = authUser?.clientId || authUser?.userId;
            if (cid) {
                const candidates: any[] = [cid];
                if (Types.ObjectId.isValid(cid)) candidates.push(new Types.ObjectId(cid));
                clientFilter.clientId = { $in: candidates };
            }
            return await this.matterModel.find(clientFilter).sort({ createdAt: -1 }).exec();
        }
        if (isExternalRole(effectiveRole)) {
            const assignedIds = (authUser?.assignedMatterIds || [])
                .filter((id: string) => Types.ObjectId.isValid(id))
                .map((id: string) => new Types.ObjectId(id));
            const orClauses: any[] = [];
            if (assignedIds.length > 0) {
                orClauses.push({ _id: { $in: assignedIds } });
            }
            if (authUser?.organisationId && Types.ObjectId.isValid(authUser.organisationId)) {
                orClauses.push({ externalOrganisationIds: new Types.ObjectId(authUser.organisationId) });
            }
            if (orClauses.length === 0) return [];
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

    @Get(':id')
    async findOne(
        @Param('id') id: string,
        @Req() req: any,
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string
    ) {
        const matter = await this.matterModel.findById(id).exec();
        if (!matter) {
            throw new NotFoundException(`Matter ${id} not found`);
        }
        const authUser = req?.user;
        const effectiveRole = normalizeRole(authUser?.role || headerRole);
        const effectiveId = authUser?.userId || headerId;
        const effectiveEmail = authUser?.email || headerEmail;

        if (isClientRole(effectiveRole)) {
            if (String(matter.status || '').toLowerCase() === 'archived' || matter.publicationState === 'internal_stalwart') {
                throw new NotFoundException(`Matter ${id} not found`);
            }
            const cid = authUser?.clientId || authUser?.userId;
            if (cid && String(matter.clientId) !== String(cid)) {
                throw new ForbiddenException('Access denied: This matter does not belong to your account.');
            }
        }
        if (isExternalRole(effectiveRole)) {
            const assigned = (authUser?.assignedMatterIds || []).map(String);
            if (!assigned.includes(String(matter._id)) || matter.publicationState === 'internal_stalwart') {
                throw new ForbiddenException('Access denied: You are only permitted to access assigned engagements.');
            }
        }
        if (effectiveRole === 'lawyer') {
            const lawyerIds = await this.resolveLawyerUserIds(effectiveId, effectiveEmail, headerName);
            const isAssigned = lawyerIds.some(lid =>
                (matter.assignedLawyerIds || []).some((aid: any) => aid.toString() === lid.toString()) ||
                (matter.assignedPartnerId && matter.assignedPartnerId.toString() === lid.toString())
            );
            if (!isAssigned) {
                throw new ForbiddenException('Access denied: You are only permitted to access matters assigned to you.');
            }
        }
        return matter;
    }

    @Patch(':id/reassign-client')
    async reassignClient(
        @Param('id') id: string,
        @Body() body: { clientId: string; transferLinkedRecords?: boolean; reason?: string; userRole?: string },
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        const role = body?.userRole || headerRole;
        if (!this.isAdminRole(role)) {
            throw new ForbiddenException('Only Administrators have permission to move a matter to another client.');
        }
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid matter identifier.');
        }
        const newClientIdRaw = (body?.clientId || '').toString().trim();
        if (!newClientIdRaw || !Types.ObjectId.isValid(newClientIdRaw)) {
            throw new BadRequestException('A valid destination client must be selected.');
        }

        const matter = await this.matterModel.findById(id).exec();
        if (!matter) {
            throw new NotFoundException(`Matter ${id} not found`);
        }

        const targetClient = await this.clientModel.findById(newClientIdRaw).exec();
        if (!targetClient) {
            throw new NotFoundException(`Target client ${newClientIdRaw} not found`);
        }

        const previousClientId = matter.clientId ? matter.clientId.toString() : '';
        const newClientObjectId = targetClient._id as Types.ObjectId;
        const newClientIdStr = newClientObjectId.toString();

        const targetClientName =
            (targetClient.type || '').toLowerCase() === 'corporate'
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
            const matterIdentifiers: any[] = [matter._id, matter._id.toString()];
            if (matter.matterNumber) {
                matterIdentifiers.push(matter.matterNumber);
            }

            const [docRes, invRes, evRes, msgRes] = await Promise.all([
                this.documentModel.updateMany(
                    { matterId: { $in: matterIdentifiers } },
                    { $set: { clientId: newClientObjectId } },
                ),
                this.invoiceModel.updateMany(
                    { caseId: { $in: matterIdentifiers } },
                    { $set: { clientId: newClientObjectId } },
                ),
                this.eventModel.updateMany(
                    { matterId: { $in: matterIdentifiers } },
                    { $set: { clientId: newClientObjectId } },
                ),
                this.messageModel.updateMany(
                    { matterId: { $in: [matter._id, matter._id.toString()] } },
                    { $set: { clientId: newClientObjectId, clientName: targetClientName } },
                ),
            ]);

            transferred.documents = docRes.modifiedCount || 0;
            transferred.invoices = invRes.modifiedCount || 0;
            transferred.events = evRes.modifiedCount || 0;
            transferred.messages = msgRes.modifiedCount || 0;
        }

        // Best-effort audit trail
        try {
            if (headerId && Types.ObjectId.isValid(headerId)) {
                await this.auditLogModel.create({
                    userId: new Types.ObjectId(headerId),
                    action: 'MATTER_CLIENT_REASSIGNED',
                    entityType: 'Matter',
                    entityId: matter._id as Types.ObjectId,
                    matterId: matter._id as Types.ObjectId,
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
        } catch {
            // Do not fail reassignment on audit log error
        }

        const movedSummary: string[] = [];
        if (transferred.documents > 0) movedSummary.push(`${transferred.documents} ${transferred.documents === 1 ? 'document' : 'documents'}`);
        if (transferred.invoices > 0) movedSummary.push(`${transferred.invoices} ${transferred.invoices === 1 ? 'invoice' : 'invoices'}`);
        if (transferred.events > 0) movedSummary.push(`${transferred.events} ${transferred.events === 1 ? 'event' : 'events'}`);
        if (transferred.messages > 0) movedSummary.push(`${transferred.messages} ${transferred.messages === 1 ? 'update' : 'updates'}`);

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

    @Patch(':id')
    async update(@Param('id') id: string, @Body() updateMatterDto: any) {
        const payload = { ...updateMatterDto };
        if (payload.clientId && typeof payload.clientId === 'string' && Types.ObjectId.isValid(payload.clientId)) {
            payload.clientId = new Types.ObjectId(payload.clientId);
        }
        if (payload.courtName && !payload.court?.name) {
            payload.court = { ...(payload.court || {}), name: payload.courtName };
        } else if (payload.court?.name && !payload.courtName) {
            payload.courtName = payload.court.name;
        }
        if (payload.suitNumber && !payload.court?.suitNumber) {
            payload.court = { ...(payload.court || {}), suitNumber: payload.suitNumber, caseNumber: payload.suitNumber };
        } else if (payload.court?.suitNumber && !payload.suitNumber) {
            payload.suitNumber = payload.court.suitNumber;
        }
        if (payload.state !== undefined) {
            payload.state = String(payload.state).trim();
            payload.court = { ...(payload.court || {}), location: payload.state };
        } else if (payload.court?.location && !payload.state) {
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

    @Post(':id/assign')
    async assignLawyers(
        @Param('id') id: string,
        @Body() assignDto: { lawyerIds: string[] },
        @Headers('x-user-role') headerRole?: string
    ) {
        if (headerRole === 'lawyer') {
            throw new ForbiddenException('Only Administrators have permission to assign lawyers to matters.');
        }
        return await this.matterModel.findByIdAndUpdate(
            id,
            { $addToSet: { assignedLawyerIds: { $each: assignDto.lawyerIds.map(i => new Types.ObjectId(i)) } } },
            { new: true }
        ).exec();
    }

    @Post(':id/close')
    async closeMatter(
        @Param('id') id: string,
        @Headers('x-user-role') headerRole?: string
    ) {
        if (headerRole === 'lawyer') {
            throw new ForbiddenException('Only Administrators have permission to close matters.');
        }
        return await this.matterModel.findByIdAndUpdate(id, { status: 'closed', closedAt: new Date() }, { new: true }).exec();
    }

    @Delete(':id')
    async deleteMatter(
        @Param('id') id: string,
        @Body() body?: { reason?: string; userRole?: string },
        @Headers('x-user-role') headerRole?: string,
        @Headers('x-user-id') headerId?: string,
        @Headers('x-user-email') headerEmail?: string,
        @Headers('x-user-name') headerName?: string,
    ) {
        const role = body?.userRole || headerRole;
        if (!this.isSuperAdminRole(role)) {
            throw new ForbiddenException(
                'Only Super Administrators have permission to permanently delete cases/matters.',
            );
        }
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid matter identifier.');
        }

        const matter = await this.matterModel.findById(id).exec();
        if (!matter) {
            throw new NotFoundException(`Matter ${id} not found`);
        }

        await this.matterModel.findByIdAndDelete(id).exec();

        // Best-effort audit trail for permanent case deletion
        try {
            if (headerId && Types.ObjectId.isValid(headerId)) {
                await this.auditLogModel.create({
                    userId: new Types.ObjectId(headerId),
                    action: 'MATTER_DELETED',
                    entityType: 'Matter',
                    entityId: matter._id as Types.ObjectId,
                    clientId: matter.clientId as Types.ObjectId | undefined,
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
        } catch {
            // Do not fail delete on audit log error
        }

        return {
            message: `Case "${matter.title}" (${matter.matterNumber || id}) has been permanently deleted.`,
            deletedId: id,
        };
    }
}

