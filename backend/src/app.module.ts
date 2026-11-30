import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import {
  appConfig,
  authConfig,
  databaseConfig,
  storageConfig,
} from './config/configuration.js';
import { MongoModule } from './database/mongo/mongo.module.js';
import { DrizzleModule } from './database/postgres/drizzle.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { JwtAuthGuard } from './modules/auth/guards/jwt-auth.guard.js';
import { RolesGuard } from './modules/auth/guards/roles.guard.js';
import { ImportsModule } from './modules/imports/imports.module.js';
import { CampaignsModule } from './modules/campaigns/campaigns.module.js';
import { FeaturesModule } from './modules/features/features.module.js';
import { RunsModule } from './modules/runs/runs.module.js';
import { SignalsModule } from './modules/signals/signals.module.js';
import { EventsModule } from './modules/events/events.module.js';
import { AnnotationsModule } from './modules/annotations/annotations.module.js';
import { ReportsModule } from './modules/reports/reports.module.js';
import { DataChainModule } from './modules/data-chain/data-chain.module.js';
import { CompareModule } from './modules/compare/compare.module.js';
import { AdminModule } from './modules/admin/admin.module.js';
import { SavedFiltersModule } from './modules/saved-filters/saved-filters.module.js';
import { StorageModule } from './storage/storage.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, authConfig, storageConfig],
    }),
    DrizzleModule,
    MongoModule,
    StorageModule,
    AuthModule,
    ImportsModule,
    CampaignsModule,
    FeaturesModule,
    RunsModule,
    SignalsModule,
    EventsModule,
    AnnotationsModule,
    ReportsModule,
    DataChainModule,
    CompareModule,
    AdminModule,
    SavedFiltersModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
