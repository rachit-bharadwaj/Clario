import {
  Body,
  Controller,
  Delete,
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
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { IsObject, IsString } from 'class-validator';
import { and, desc, eq } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { DRIZZLE_DB } from '../../database/postgres/drizzle.module.js';
import * as schema from '../../database/postgres/schema/index.js';
import {
  CurrentUser,
  type AuthUser,
} from '../auth/decorators/current-user.decorator.js';

export class CreateSavedFilterDto {
  @ApiProperty({ example: 'HIL Failed BSM Runs' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'runs' })
  @IsString()
  scope: string;

  @ApiProperty({ example: { environment: 'HIL', sourceOutcome: 'failed' } })
  @IsObject()
  filters: Record<string, unknown>;
}

@ApiTags('saved-filters')
@ApiBearerAuth()
@Controller('saved-filters')
export class SavedFiltersController {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: PostgresJsDatabase<typeof schema>,
  ) {}

  @Get()
  @ApiOperation({ summary: 'List personal saved filter presets' })
  @ApiResponse({ status: 200, description: 'Saved filters' })
  findMine(@CurrentUser() user: AuthUser) {
    return this.db
      .select()
      .from(schema.savedFilters)
      .where(eq(schema.savedFilters.userId, user.id))
      .orderBy(desc(schema.savedFilters.createdAt));
  }

  @Post()
  @ApiOperation({ summary: 'Save a personal filter preset' })
  @ApiResponse({ status: 201, description: 'Filter saved' })
  async create(
    @Body() dto: CreateSavedFilterDto,
    @CurrentUser() user: AuthUser,
  ) {
    const [created] = await this.db
      .insert(schema.savedFilters)
      .values({
        userId: user.id,
        name: dto.name,
        scope: dto.scope,
        filters: dto.filters,
      })
      .returning();
    return created;
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a personal saved filter' })
  @ApiResponse({ status: 200, description: 'Filter deleted' })
  async remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    await this.db
      .delete(schema.savedFilters)
      .where(
        and(
          eq(schema.savedFilters.id, id),
          eq(schema.savedFilters.userId, user.id),
        ),
      );
    return { deleted: true };
  }
}

@Module({
  controllers: [SavedFiltersController],
})
export class SavedFiltersModule {}
