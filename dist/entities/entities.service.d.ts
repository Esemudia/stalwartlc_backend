import { OnModuleInit } from '@nestjs/common';
import { Model } from 'mongoose';
import { Entity } from './schemas/entity.schema';
import { Client } from '../clients/schemas/client.schema';
import { Matter } from '../matters/schemas/matter.schema';
export declare class EntitiesService implements OnModuleInit {
    private entityModel;
    private clientModel;
    private matterModel;
    private readonly logger;
    constructor(entityModel: Model<Entity>, clientModel: Model<Client>, matterModel: Model<Matter>);
    onModuleInit(): Promise<void>;
    migrateDefaults(): Promise<{
        createdEntities: number;
        linkedMatters: number;
    }>;
}
