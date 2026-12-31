import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Entity } from './schemas/entity.schema';
import { Client } from '../clients/schemas/client.schema';
import { Matter } from '../matters/schemas/matter.schema';

@Injectable()
export class EntitiesService implements OnModuleInit {
  private readonly logger = new Logger(EntitiesService.name);

  constructor(
    @InjectModel(Entity.name) private entityModel: Model<Entity>,
    @InjectModel(Client.name) private clientModel: Model<Client>,
    @InjectModel(Matter.name) private matterModel: Model<Matter>,
  ) {}

  async onModuleInit() {
    try {
      await this.migrateDefaults();
    } catch (err: any) {
      this.logger.warn(`Entity default migration skipped/deferred: ${err?.message || err}`);
    }
  }

  async migrateDefaults() {
    const clients = await this.clientModel.find().exec();
    let createdCount = 0;
    let linkedMattersCount = 0;

    for (const client of clients) {
      let primary = await this.entityModel
        .findOne({ clientId: client._id, isPrimary: true })
        .exec();

      if (!primary) {
        primary = await this.entityModel.findOne({ clientId: client._id }).exec();
      }

      if (!primary) {
        const displayName =
          client.type === 'corporate'
            ? client.companyName || client.email
            : `${client.firstName || ''} ${client.lastName || ''}`.trim() || client.email;

        primary = await this.entityModel.create({
          clientId: client._id,
          name: displayName,
          entityType: client.type === 'corporate' ? 'Group Holding' : 'Individual Principal',
          registeredOffice: client.address
            ? [client.address.street, client.address.city, client.address.state, client.address.country]
                .filter(Boolean)
                .join(', ')
            : undefined,
          isPrimary: true,
          status: client.status || 'active',
        });
        createdCount++;
      }

      const res = await this.matterModel
        .updateMany(
          { clientId: client._id, $or: [{ entityId: { $exists: false } }, { entityId: null }] },
          { $set: { entityId: primary._id } },
        )
        .exec();
      linkedMattersCount += res.modifiedCount || 0;
    }

    if (createdCount > 0 || linkedMattersCount > 0) {
      this.logger.log(
        `Idempotent Entity migration: created ${createdCount} primary entities, linked ${linkedMattersCount} matters.`,
      );
    }
    return { createdEntities: createdCount, linkedMatters: linkedMattersCount };
  }
}
