import { TasksController } from './tasks.controller';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Task, TaskSchema } from './schemas/task.schema';
import { CommunicationsModule } from '../communications/communications.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Task.name, schema: TaskSchema }]),
    CommunicationsModule,
  ],
  providers: [],
  controllers: [TasksController],
  exports: [MongooseModule],
})
export class TasksModule {}