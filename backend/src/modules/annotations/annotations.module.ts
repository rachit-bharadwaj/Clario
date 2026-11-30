import {
  Body,
  Controller,
  Get,
  Inject,
  Module,
  Param,
  Post,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiProperty,
  ApiPropertyOptional,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { IsArray, IsNumber, IsOptional, IsString } from 'class-validator';
import { desc, eq } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { DRIZZLE_DB } from '../../database/postgres/drizzle.module.js';
import * as schema from '../../database/postgres/schema/index.js';
import { Roles } from '../auth/decorators/auth.decorators.js';
import {
  CurrentUser,
  type AuthUser,
} from '../auth/decorators/current-user.decorator.js';

export class CreateAnnotationDto {
  @ApiProperty({ example: 'False positive BSM alert during lane merge' })
  @IsString()
  text: string;

  @ApiPropertyOptional({ example: 12.4 })
  @IsOptional()
  @IsNumber()
  timeRangeStart?: number;

  @ApiPropertyOptional({ example: 15.8 })
  @IsOptional()
  @IsNumber()
  timeRangeEnd?: number;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  evidenceRefs?: string[];
}

@ApiTags('annotations')
@ApiBearerAuth()
@Controller('runs/:runId/annotations')
export class AnnotationsController {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: PostgresJsDatabase<typeof schema>,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List annotations for a test run' })
  @ApiResponse({ status: 200, description: 'List of annotations' })
  findByRun(@Param('runId') runId: string) {
    return this.db
      .select()
      .from(schema.annotations)
      .where(eq(schema.annotations.runId, runId))
      .orderBy(desc(schema.annotations.createdAt));
  }

  @Post()
  @Roles('ENGINEER', 'ADMIN')
  @ApiOperation({ summary: 'Create an investigation annotation' })
  @ApiResponse({ status: 201, description: 'Annotation created' })
  async create(
    @Param('runId') runId: string,
    @Body() dto: CreateAnnotationDto,
    @CurrentUser() user: AuthUser,
  ) {
    const [created] = await this.db
      .insert(schema.annotations)
      .values({
        runId,
        authorId: user.id,
        text: dto.text,
        timeRangeStart: dto.timeRangeStart ?? null,
        timeRangeEnd: dto.timeRangeEnd ?? null,
        evidenceRefs: dto.evidenceRefs ?? [],
      })
      .returning();

    await this.db.insert(schema.auditLogs).values({
      userId: user.id,
      action: 'annotation.create',
      resourceType: 'annotation',
      resourceId: created.id,
      details: { runId },
    });

    return created;
  }
}

@Module({
  controllers: [AnnotationsController],
})
export class AnnotationsModule {}
