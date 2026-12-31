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
exports.InvoicesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const invoice_schema_1 = require("./schemas/invoice.schema");
const request_context_1 = require("../auth/request-context");
let InvoicesController = class InvoicesController {
    invoiceModel;
    constructor(invoiceModel) {
        this.invoiceModel = invoiceModel;
    }
    normalizeInvoiceNumbers(inv) {
        const total = Math.max(0, Number(inv.amount) || 0);
        let paid = Math.max(0, Number(inv.amountPaid) || 0);
        if (inv.status === 'paid' && paid === 0 && total > 0) {
            paid = total;
        }
        const outstanding = Math.max(0, Number((total - paid).toFixed(2)));
        return { total, paid, outstanding };
    }
    async create(createDto, req, headerName) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('You do not have permission to create invoices.');
        }
        const total = Number(createDto.amount) || 0;
        let amountPaid = Number(createDto.amountPaid) || 0;
        if (createDto.status === 'paid' && amountPaid === 0) {
            amountPaid = total;
        }
        if (amountPaid < 0)
            amountPaid = 0;
        if (amountPaid > total)
            amountPaid = total;
        const outstandingBalance = Math.max(0, Number((total - amountPaid).toFixed(2)));
        let status = createDto.status || 'pending';
        if (total > 0 && outstandingBalance === 0) {
            status = 'paid';
        }
        else if (amountPaid > 0 && outstandingBalance > 0) {
            status = 'partial';
        }
        const payments = Array.isArray(createDto.payments) ? [...createDto.payments] : [];
        if (amountPaid > 0 && payments.length === 0) {
            payments.push({
                amount: amountPaid,
                paidAt: new Date(),
                method: createDto.paymentMethod || 'Initial Payment',
                reference: createDto.paymentReference || '',
                note: 'Initial payment recorded at invoice creation',
                recordedBy: headerName || 'Administration',
            });
        }
        const inv = new this.invoiceModel({
            ...createDto,
            amount: total,
            amountPaid,
            outstandingBalance,
            status,
            payments,
        });
        return inv.save();
    }
    async findAll(req) {
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        if ((0, request_context_1.isExternalRole)(role)) {
            return [];
        }
        let list;
        if ((0, request_context_1.isClientRole)(role)) {
            const cid = authUser?.clientId || authUser?.userId;
            const candidates = [cid];
            if (cid && mongoose_2.Types.ObjectId.isValid(cid)) {
                candidates.push(new mongoose_2.Types.ObjectId(cid));
            }
            list = await this.invoiceModel.find({ clientId: { $in: candidates } }).sort({ createdAt: -1 }).exec();
        }
        else {
            list = await this.invoiceModel.find().sort({ createdAt: -1 }).exec();
        }
        return list.map(doc => {
            const obj = doc.toObject();
            const { paid, outstanding } = this.normalizeInvoiceNumbers(obj);
            return {
                ...obj,
                amountPaid: paid,
                outstandingBalance: outstanding,
                payments: Array.isArray(obj.payments) ? obj.payments : [],
            };
        });
    }
    async findOne(id, req) {
        const doc = await this.invoiceModel.findById(id).exec();
        if (!doc)
            return null;
        const authUser = req?.user;
        const role = (0, request_context_1.normalizeRole)(authUser?.role);
        if ((0, request_context_1.isExternalRole)(role)) {
            throw new common_1.ForbiddenException('External partners cannot view client invoices.');
        }
        if ((0, request_context_1.isClientRole)(role)) {
            const cid = authUser?.clientId || authUser?.userId;
            if (String(doc.clientId) !== String(cid)) {
                throw new common_1.ForbiddenException('You can only view your own invoices.');
            }
        }
        const obj = doc.toObject();
        const { paid, outstanding } = this.normalizeInvoiceNumbers(obj);
        return {
            ...obj,
            amountPaid: paid,
            outstandingBalance: outstanding,
            payments: Array.isArray(obj.payments) ? obj.payments : [],
        };
    }
    async update(id, updateDto, req) {
        const role = (0, request_context_1.normalizeRole)(req?.user?.role);
        if ((0, request_context_1.isClientRole)(role) || (0, request_context_1.isExternalRole)(role) || role === 'auditor') {
            throw new common_1.ForbiddenException('You do not have permission to update invoices.');
        }
        const existing = await this.invoiceModel.findById(id).exec();
        if (!existing) {
            throw new common_1.NotFoundException('Invoice not found');
        }
        const payload = { ...updateDto };
        const nextAmount = payload.amount !== undefined ? Number(payload.amount) : Number(existing.amount) || 0;
        let nextPaid = payload.amountPaid !== undefined
            ? Number(payload.amountPaid)
            : Number(existing.amountPaid) || 0;
        if (payload.status === 'paid' && payload.amountPaid === undefined) {
            nextPaid = nextAmount;
        }
        if (nextPaid < 0)
            nextPaid = 0;
        if (nextPaid > nextAmount)
            nextPaid = nextAmount;
        const nextOutstanding = Math.max(0, Number((nextAmount - nextPaid).toFixed(2)));
        payload.amount = nextAmount;
        payload.amountPaid = nextPaid;
        payload.outstandingBalance = nextOutstanding;
        if (nextAmount > 0 && nextOutstanding === 0) {
            payload.status = 'paid';
        }
        else if (nextPaid > 0 && nextOutstanding > 0 && payload.status !== 'overdue') {
            payload.status = 'partial';
        }
        return this.invoiceModel.findByIdAndUpdate(id, payload, { new: true }).exec();
    }
    async delete(id, req) {
        if (!(0, request_context_1.isAdminRole)(req?.user?.role)) {
            throw new common_1.ForbiddenException('Only administrators can delete invoices.');
        }
        return this.invoiceModel.findByIdAndDelete(id).exec();
    }
    async recordPartPayment(id, body, headerName) {
        const inv = await this.invoiceModel.findById(id).exec();
        if (!inv) {
            throw new common_1.NotFoundException('Invoice not found');
        }
        const paymentAmount = Number(body?.amount);
        if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
            throw new common_1.BadRequestException('Part payment amount must be greater than zero.');
        }
        const { total, paid, outstanding } = this.normalizeInvoiceNumbers(inv);
        if (outstanding <= 0) {
            throw new common_1.BadRequestException('This invoice is already fully paid with zero outstanding balance.');
        }
        if (paymentAmount > outstanding + 0.005) {
            throw new common_1.BadRequestException(`Part payment (${paymentAmount.toLocaleString()}) exceeds the current outstanding balance (${outstanding.toLocaleString()}).`);
        }
        const appliedAmount = Math.min(paymentAmount, outstanding);
        const newAmountPaid = Number((paid + appliedAmount).toFixed(2));
        const newOutstanding = Math.max(0, Number((total - newAmountPaid).toFixed(2)));
        const paymentEntry = {
            amount: appliedAmount,
            paidAt: body?.paidAt ? new Date(body.paidAt) : new Date(),
            method: (body?.method || 'Bank Transfer').trim(),
            reference: (body?.reference || '').trim(),
            note: (body?.note || '').trim(),
            recordedBy: (body?.recordedBy || headerName || 'Administration').trim(),
        };
        inv.payments = [...(Array.isArray(inv.payments) ? inv.payments : []), paymentEntry];
        inv.amountPaid = newAmountPaid;
        inv.outstandingBalance = newOutstanding;
        inv.status = newOutstanding <= 0 ? 'paid' : 'partial';
        inv.markModified('payments');
        await inv.save();
        return {
            success: true,
            message: newOutstanding <= 0
                ? `Final payment of ${appliedAmount.toLocaleString()} recorded. Invoice ${inv.invoiceNumber} is now fully paid.`
                : `Part payment of ${appliedAmount.toLocaleString()} deducted. Remaining outstanding balance: ${newOutstanding.toLocaleString()}.`,
            invoice: inv,
        };
    }
    async pay(id, headerName) {
        const inv = await this.invoiceModel.findById(id);
        if (!inv) {
            throw new common_1.NotFoundException('Invoice not found');
        }
        const { total, outstanding } = this.normalizeInvoiceNumbers(inv);
        if (outstanding > 0) {
            inv.payments = [
                ...(Array.isArray(inv.payments) ? inv.payments : []),
                {
                    amount: outstanding,
                    paidAt: new Date(),
                    method: 'Full Settlement',
                    reference: '',
                    note: 'Full remaining balance marked as paid',
                    recordedBy: headerName || 'Administration',
                },
            ];
            inv.markModified('payments');
        }
        inv.amountPaid = total;
        inv.outstandingBalance = 0;
        inv.status = 'paid';
        await inv.save();
        return { success: true, message: 'Payment processed successfully', invoice: inv };
    }
};
exports.InvoicesController = InvoicesController;
__decorate([
    (0, common_1.Post)(),
    (0, swagger_1.ApiOperation)({ summary: 'Create an invoice (Admin/Lawyer only)' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __param(2, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object, String]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Get invoices (filtered by client if role is client)' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get invoice by ID' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Update an invoice' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Delete an invoice' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "delete", null);
__decorate([
    (0, common_1.Post)(':id/part-payment'),
    (0, swagger_1.ApiOperation)({ summary: 'Deduct a client part payment from the outstanding invoice fee' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "recordPartPayment", null);
__decorate([
    (0, common_1.Post)(':id/pay'),
    (0, swagger_1.ApiOperation)({ summary: 'Record full remaining payment on an invoice' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Headers)('x-user-name')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], InvoicesController.prototype, "pay", null);
exports.InvoicesController = InvoicesController = __decorate([
    (0, swagger_1.ApiTags)('Invoices / Payments'),
    (0, common_1.Controller)('api/v1/invoices'),
    __param(0, (0, mongoose_1.InjectModel)(invoice_schema_1.Invoice.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], InvoicesController);
//# sourceMappingURL=invoices.controller.js.map