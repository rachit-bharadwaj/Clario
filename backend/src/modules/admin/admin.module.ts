import {
  Body,
  Controller,
  Get,
  Inject,
  Module,
  NotFoundException,
  Param,
  Patch,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiProperty,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { desc, eq } from 'drizzle-orm';
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js';
import { PaginationDto } from '../../common/dto/pagination.dto.js';
import { DRIZZLE_DB } from '../../database/postgres/drizzle.module.js';
import * as schema from '../../database/postgres/schema/index.js';
import { Roles } from '../auth/decorators/auth.decorators.js';
import {
  CurrentUser,
  type AuthUser,
} from '../auth/decorators/current-user.decorator.js';

export class UpdateUserRoleDto {
  @ApiProperty({ enum: ['VIEWER', 'ENGINEER', 'ADMIN'] })
  @IsEnum(['VIEWER', 'ENGINEER', 'ADMIN'])
  role: 'VIEWER' | 'ENGINEER' | 'ADMIN';
}

@ApiTags('admin')
@ApiBearerAuth()
@Roles('ADMIN')
@Controller('admin')
export class AdminController {
  constructor(
    @Inject(DRIZZLE_DB) private readonly db: PostgresJsDatabase<typeof schema>,
  ) {}

  @Get('users')
  @ApiOperation({ summary: 'List all users (Admin only)' })
  @ApiResponse({ status: 200, description: 'List of users' })
  listUsers() {
    return this.db
      .select({
        id: schema.users.id,
        email: schema.users.email,
        name: schema.users.name,
        role: schema.users.role,
        provider: schema.users.provider,
        isActive: schema.users.isActive,
        lastLoginAt: schema.users.lastLoginAt,
        createdAt: schema.users.createdAt,
      })
      .from(schema.users)
      .orderBy(desc(schema.users.createdAt));
  }

  @Patch('users/:id/role')
  @ApiOperation({ summary: 'Update a user role (Admin only)' })
  @ApiResponse({ status: 200, description: 'User role updated' })
  async updateUserRole(
    @Param('id') id: string,
    @Body() dto: UpdateUserRoleDto,
    @CurrentUser() admin: AuthUser,
  ) {
    const [updated] = await this.db
      .update(schema.users)
      .set({ role: dto.role, updatedAt: new Date() })
      .where(eq(schema.users.id, id))
      .returning();

    if (!updated) {
      throw new NotFoundException(`User ${id} not found`);
    }

    await this.db.insert(schema.auditLogs).values({
      userId: admin.id,
      action: 'user.role_change',
      resourceType: 'user',
      resourceId: id,
      details: { newRole: dto.role },
    });

    return updated;
  }

  @Get('audit-logs')
  @ApiOperation({ summary: 'List audit logs (Admin only)' })
  @ApiResponse({ status: 200, description: 'Paginated audit logs' })
  async listAuditLogs(@Query() pagination: PaginationDto) {
    const page = pagination.page ?? 1;
    const limit = pagination.limit ?? 20;
    const rows = await this.db
      .select()
      .from(schema.auditLogs)
      .orderBy(desc(schema.auditLogs.createdAt))
      .limit(limit)
      .offset((page - 1) * limit);

    return { data: rows, meta: { page, limit } };
  }

  @Get('failed-imports')
  @ApiOperation({ summary: 'List failed import jobs for diagnostics (Admin only)' })
  @ApiResponse({ status: 200, description: 'Failed import jobs' })
  listFailedImports() {
    return this.db
      .select()
      .from(schema.importJobs)
      .where(eq(schema.importJobs.state, 'failed'))
      .orderBy(desc(schema.importJobs.createdAt));
  }
}

@Module({
  controllers: [AdminController],
})
export class AdminModule {}
