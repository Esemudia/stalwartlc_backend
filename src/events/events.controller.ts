import { Controller, Get, Post, Body, Patch, Param, Delete, Req } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Event } from './schemas/event.schema';
import { isExternalRole, normalizeRole } from '../auth/request-context';

@Controller('api/v1/events')
export class EventsController {
    constructor(@InjectModel(Event.name) private readonly model: Model<Event>) { }

    @Post()
    async create(@Body() createDto: any) {
        const created = new this.model(createDto);
        return await created.save();
    }

    @Get()
    async findAll(@Req() req: any) {
        const authUser = req?.user;
        if (isExternalRole(normalizeRole(authUser?.role))) {
            const matterIds = (authUser?.assignedMatterIds || [])
                .filter((id: string) => Types.ObjectId.isValid(id))
                .map((id: string) => new Types.ObjectId(id));
            if (matterIds.length === 0) return [];
            return await this.model.find({ matterId: { $in: matterIds } }).exec();
        }
        return await this.model.find().exec();
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        return await this.model.findById(id).exec();
    }

    @Patch(':id')
    async update(@Param('id') id: string, @Body() updateDto: any) {
        return await this.model.findByIdAndUpdate(id, updateDto, { new: true }).exec();
    }

    @Delete(':id')
    async remove(@Param('id') id: string) {
        return await this.model.findByIdAndDelete(id).exec();
    }
}
