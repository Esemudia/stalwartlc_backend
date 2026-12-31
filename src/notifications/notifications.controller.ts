import { Controller, Get, Post, Body, Patch, Param, Delete, Req } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Notification } from './schemas/notification.schema';
import { NotificationService } from './notification.service';
import { isAdminRole } from '../auth/request-context';

@Controller('api/v1/notifications')
export class NotificationsController {
  constructor(
    @InjectModel(Notification.name) private readonly model: Model<Notification>,
    private readonly notificationService: NotificationService,
  ) {}

  @Post()
  async create(@Body() createDto: any) {
    if (createDto.channels) {
      return this.notificationService.dispatch(createDto);
    }
    const created = new this.model(createDto);
    return await created.save();
  }

  @Get()
  async findAll(@Req() req: any) {
    const authUser = req?.user;
    if (isAdminRole(authUser?.role)) {
      return await this.model.find().sort({ createdAt: -1 }).limit(200).exec();
    }
    if (authUser?.userId && Types.ObjectId.isValid(authUser.userId)) {
      return await this.model
        .find({ recipientId: new Types.ObjectId(authUser.userId) })
        .sort({ createdAt: -1 })
        .limit(100)
        .exec();
    }
    return [];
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
