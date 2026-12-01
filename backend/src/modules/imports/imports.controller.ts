import {
  Controller,
  Get,
  Param,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { PaginationDto } from '../../common/dto/pagination.dto.js';
import { Roles } from '../auth/decorators/auth.decorators.js';
import {
  CurrentUser,
  type AuthUser,
} from '../auth/decorators/current-user.decorator.js';
import { CreateImportDto, ImportJobResponseDto } from './dto/import.dto.js';
import { ImportsService } from './imports.service.js';

@ApiTags('imports')
@ApiBearerAuth()
@Controller('imports')
export class ImportsController {
  constructor(private readonly importsService: ImportsService) {}

  @Post()
  @Roles('ENGINEER', 'ADMIN')
  @UseInterceptors(FileInterceptor('manifest'))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload a package manifest to create an import job' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        manifest: { type: 'string', format: 'binary' },
        workspaceId: { type: 'string' },
      },
      required: ['manifest'],
    },
  })
  @ApiResponse({ status: 201, type: ImportJobResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid manifest or unsupported schema' })
  @ApiResponse({ status: 409, description: 'Duplicate package checksum' })
  async uploadManifest(
    @UploadedFile() file: { buffer: Buffer; originalname: string },
    @Query() dto: CreateImportDto,
    @CurrentUser() user: AuthUser,
  ) {
    if (!file) {
      throw new BadRequestException({
        code: 'INVALID_MANIFEST',
        message: 'manifest file is required',
      });
    }
    return this.importsService.createImportFromManifest(
      file.buffer,
      user.id,
      dto.workspaceId,
      file.originalname,
    );
  }

  @Get()
  @ApiOperation({ summary: 'List import jobs with pagination' })
  @ApiResponse({ status: 200, type: [ImportJobResponseDto] })
  list(@Query() pagination: PaginationDto) {
    return this.importsService.listImportJobs(
      pagination.page,
      pagination.limit,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get import job status, counts, and ingestion logs' })
  @ApiResponse({ status: 200, type: ImportJobResponseDto })
  @ApiResponse({ status: 404, description: 'Import job not found' })
  getOne(@Param('id') id: string) {
    return this.importsService.getImportJob(id);
  }

  @Post(':id/retry')
  @Roles('ADMIN', 'ENGINEER')
  @ApiOperation({ summary: 'Retry a failed or partial import job' })
  @ApiResponse({ status: 200, type: ImportJobResponseDto })
  retry(@Param('id') id: string) {
    return this.importsService.retryImportJob(id);
  }
}
