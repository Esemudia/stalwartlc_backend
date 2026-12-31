import { Model, Types } from 'mongoose';
import { Invoice, InvoiceDocument } from './schemas/invoice.schema';
export declare class InvoicesController {
    private invoiceModel;
    constructor(invoiceModel: Model<InvoiceDocument>);
    private normalizeInvoiceNumbers;
    create(createDto: any, req: any, headerName?: string): Promise<import("mongoose").Document<unknown, {}, InvoiceDocument, {}, import("mongoose").DefaultSchemaOptions> & Invoice & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }>;
    findAll(req: any): Promise<any[]>;
    findOne(id: string, req: any): Promise<{
        amountPaid: number;
        outstandingBalance: number;
        payments: import("./schemas/invoice.schema").InvoicePaymentEntry[];
        invoiceNumber: string;
        clientId: import("../users/schemas/user.schema").User;
        caseId?: import("../cases/schemas/case.schema").Case;
        amount: number;
        status: string;
        issuedDate: string;
        dueDate: string;
        description: string;
        _id: Types.ObjectId;
        $locals: Record<string, unknown>;
        $op: "save" | "validate" | "remove" | null;
        $where: Record<string, unknown>;
        baseModelName?: string;
        collection: import("mongoose").Collection;
        db: import("mongoose").Connection;
        errors?: import("mongoose").Error.ValidationError;
        isNew: boolean;
        schema: import("mongoose").Schema;
        __v: number;
    } | null>;
    update(id: string, updateDto: any, req: any): Promise<(import("mongoose").Document<unknown, {}, InvoiceDocument, {}, import("mongoose").DefaultSchemaOptions> & Invoice & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    delete(id: string, req: any): Promise<(import("mongoose").Document<unknown, {}, InvoiceDocument, {}, import("mongoose").DefaultSchemaOptions> & Invoice & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
        _id: Types.ObjectId;
    }> & {
        __v: number;
    } & {
        id: string;
    }) | null>;
    recordPartPayment(id: string, body: {
        amount: number;
        method?: string;
        reference?: string;
        note?: string;
        paidAt?: string;
        recordedBy?: string;
    }, headerName?: string): Promise<{
        success: boolean;
        message: string;
        invoice: import("mongoose").Document<unknown, {}, InvoiceDocument, {}, import("mongoose").DefaultSchemaOptions> & Invoice & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
    }>;
    pay(id: string, headerName?: string): Promise<{
        success: boolean;
        message: string;
        invoice: import("mongoose").Document<unknown, {}, InvoiceDocument, {}, import("mongoose").DefaultSchemaOptions> & Invoice & import("mongoose").Document<Types.ObjectId, any, any, Record<string, any>, {}> & Required<{
            _id: Types.ObjectId;
        }> & {
            __v: number;
        } & {
            id: string;
        };
    }>;
}
