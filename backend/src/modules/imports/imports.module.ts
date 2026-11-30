import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  IngestionLog,
  IngestionLogSchema,
} from '../../database/mongo/schemas/ingestion-log.schema.js';
import {
  PackageManifest,
  PackageManifestSchema,
} from '../../database/mongo/schemas/package-manifest.schema.js';
import { ImportsController } from './imports.controller.js';
import { ImportsService } from './imports.service.js';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: PackageManifest.name, schema: PackageManifestSchema },
      { name: IngestionLog.name, schema: IngestionLogSchema },
    ]),
  ],
  controllers: [ImportsController],
  providers: [ImportsService],
  exports: [ImportsService],
})
export class ImportsModule {}
