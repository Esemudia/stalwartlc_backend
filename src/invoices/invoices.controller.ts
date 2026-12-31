import {
    Controller,
    Post,
    Body,
    Get,
    Patch,
    Delete,
    Param,
    Request,
    Headers,
    BadRequestException,
    NotFoundException,
    ForbiddenException,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Invoice, InvoiceDocument } from './schemas/invoice.schema';
import { isAdminRole, isClientRole, isExternalRole, normalizeRole } from '../auth/request-context';

@ApiTags('Invoices / Payments')
@Controller('api/v1/invoices')
export class InvoicesController {
    constructor(@InjectModel(Invoice.name) private invoiceModel: Model<InvoiceDocument>) { }

    private normalizeInvoiceNumbers(inv: any) {
        const total = Math.max(0, Number(inv.amount) || 0);
        let paid = Math.max(0, Number(inv.amountPaid) || 0);
        if (inv.status === 'paid' && paid === 0 && total > 0) {
            paid = total;
        }
        const outstanding = Math.max(0, Number((total - paid).toFixed(2)));
        return { total, paid, outstanding };
    }

    @Post()
    @ApiOperation({ summary: 'Create an invoice (Admin/Lawyer only)' })
    async create(@Body() createDto: any, @Request() req: any, @Headers('x-user-name') headerName?: string) {
        const role = normalizeRole(req?.user?.role);
        if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
            throw new ForbiddenException('You do not have permission to create invoices.');
        }
        const total = Number(createDto.amount) || 0;
        let amountPaid = Number(createDto.amountPaid) || 0;
        if (createDto.status === 'paid' && amountPaid === 0) {
            amountPaid = total;
        }
        if (amountPaid < 0) amountPaid = 0;
        if (amountPaid > total) amountPaid = total;

        const outstandingBalance = Math.max(0, Number((total - amountPaid).toFixed(2)));
        let status = createDto.status || 'pending';
        if (total > 0 && outstandingBalance === 0) {
            status = 'paid';
        } else if (amountPaid > 0 && outstandingBalance > 0) {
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

    @Get()
    @ApiOperation({ summary: 'Get invoices (filtered by client if role is client)' })
    async findAll(@Request() req: any) {
        const authUser = req?.user;
        const role = normalizeRole(authUser?.role);
        if (isExternalRole(role)) {
            return [];
        }
        let list: InvoiceDocument[];
        if (isClientRole(role)) {
            const cid = authUser?.clientId || authUser?.userId;
            const candidates: any[] = [cid];
            if (cid && Types.ObjectId.isValid(cid)) {
                candidates.push(new Types.ObjectId(cid));
            }
            list = await this.invoiceModel.find({ clientId: { $in: candidates } }).sort({ createdAt: -1 }).exec();
        } else {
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

    @Get(':id')
    @ApiOperation({ summary: 'Get invoice by ID' })
    async findOne(@Param('id') id: string, @Request() req: any) {
        const doc = await this.invoiceModel.findById(id).exec();
        if (!doc) return null;
        const authUser = req?.user;
        const role = normalizeRole(authUser?.role);
        if (isExternalRole(role)) {
            throw new ForbiddenException('External partners cannot view client invoices.');
        }
        if (isClientRole(role)) {
            const cid = authUser?.clientId || authUser?.userId;
            if (String(doc.clientId) !== String(cid)) {
                throw new ForbiddenException('You can only view your own invoices.');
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

    @Patch(':id')
    @ApiOperation({ summary: 'Update an invoice' })
    async update(@Param('id') id: string, @Body() updateDto: any, @Request() req: any) {
        const role = normalizeRole(req?.user?.role);
        if (isClientRole(role) || isExternalRole(role) || role === 'auditor') {
            throw new ForbiddenException('You do not have permission to update invoices.');
        }
        const existing = await this.invoiceModel.findById(id).exec();
        if (!existing) {
            throw new NotFoundException('Invoice not found');
        }

        const payload = { ...updateDto };
        const nextAmount =
            payload.amount !== undefined ? Number(payload.amount) : Number(existing.amount) || 0;
        let nextPaid =
            payload.amountPaid !== undefined
                ? Number(payload.amountPaid)
                : Number(existing.amountPaid) || 0;

        if (payload.status === 'paid' && payload.amountPaid === undefined) {
            nextPaid = nextAmount;
        }
        if (nextPaid < 0) nextPaid = 0;
        if (nextPaid > nextAmount) nextPaid = nextAmount;

        const nextOutstanding = Math.max(0, Number((nextAmount - nextPaid).toFixed(2)));
        payload.amount = nextAmount;
        payload.amountPaid = nextPaid;
        payload.outstandingBalance = nextOutstanding;

        if (nextAmount > 0 && nextOutstanding === 0) {
            payload.status = 'paid';
        } else if (nextPaid > 0 && nextOutstanding > 0 && payload.status !== 'overdue') {
            payload.status = 'partial';
        }

        return this.invoiceModel.findByIdAndUpdate(id, payload, { new: true }).exec();
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete an invoice' })
    async delete(@Param('id') id: string, @Request() req: any) {
        if (!isAdminRole(req?.user?.role)) {
            throw new ForbiddenException('Only administrators can delete invoices.');
        }
        return this.invoiceModel.findByIdAndDelete(id).exec();
    }

    @Post(':id/part-payment')
    @ApiOperation({ summary: 'Deduct a client part payment from the outstanding invoice fee' })
    async recordPartPayment(
        @Param('id') id: string,
        @Body()
        body: {
            amount: number;
            method?: string;
            reference?: string;
            note?: string;
            paidAt?: string;
            recordedBy?: string;
        },
        @Headers('x-user-name') headerName?: string,
    ) {
        const inv = await this.invoiceModel.findById(id).exec();
        if (!inv) {
            throw new NotFoundException('Invoice not found');
        }

        const paymentAmount = Number(body?.amount);
        if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
            throw new BadRequestException('Part payment amount must be greater than zero.');
        }

        const { total, paid, outstanding } = this.normalizeInvoiceNumbers(inv);
        if (outstanding <= 0) {
            throw new BadRequestException('This invoice is already fully paid with zero outstanding balance.');
        }

        if (paymentAmount > outstanding + 0.005) {
            throw new BadRequestException(
                `Part payment (${paymentAmount.toLocaleString()}) exceeds the current outstanding balance (${outstanding.toLocaleString()}).`,
            );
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
            message:
                newOutstanding <= 0
                    ? `Final payment of ${appliedAmount.toLocaleString()} recorded. Invoice ${inv.invoiceNumber} is now fully paid.`
                    : `Part payment of ${appliedAmount.toLocaleString()} deducted. Remaining outstanding balance: ${newOutstanding.toLocaleString()}.`,
            invoice: inv,
        };
    }

    @Post(':id/pay')
    @ApiOperation({ summary: 'Record full remaining payment on an invoice' })
    async pay(@Param('id') id: string, @Headers('x-user-name') headerName?: string) {
        const inv = await this.invoiceModel.findById(id);
        if (!inv) {
            throw new NotFoundException('Invoice not found');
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
}
