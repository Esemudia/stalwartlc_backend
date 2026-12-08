import { Controller, Get, Post, Body, Patch, Param, Delete, Headers, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DocumentVersion } from './schemas/documentversion.schema';

@Controller('api/v1/document-versions')
export class DocumentVersionsController {
    constructor(@InjectModel(DocumentVersion.name) private readonly model: Model<DocumentVersion>) { }

    private assertAdmin(role?: string) {
        const normalized = (role || '').toLowerCase().trim();
        const isAdmin = ['super_admin', 'superadmin', 'admin', 'managing_partner', 'exec_secretary'].includes(normalized);
        if (!isAdmin) {
            throw new ForbiddenException(
                'Direct alterations to document versions are disabled. Submit a document alteration request for admin approval.',
            );
        }
    }

    @Post()
    async create(@Body() createDto: any, @Headers('x-user-role') headerRole?: string) {
        this.assertAdmin(headerRole);
        const created = new this.model(createDto);
        return await created.save();
    }

    @Get()
    async findAll() {
        return await this.model.find().exec();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return await this.model.findById(id).exec();
    }

    @Patch(':id')
    async update(@Param('id') id: string, @Body() updateDto: any, @Headers('x-user-role') headerRole?: string) {
        this.assertAdmin(headerRole);
        return await this.model.findByIdAndUpdate(id, updateDto, { new: true }).exec();
    }

    @Delete(':id')
    async remove(@Param('id') id: string, @Headers('x-user-role') headerRole?: string) {
        this.assertAdmin(headerRole);
        return await this.model.findByIdAndDelete(id).exec();
    }
}
