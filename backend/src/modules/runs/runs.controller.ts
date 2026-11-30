import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/auth.decorators.js';
import { CreateRunDto, RunFilterDto } from './dto/run.dto.js';
import { RunsService } from './runs.service.js';

@ApiTags('runs')
@ApiBearerAuth()
@Controller('runs')
export class RunsController {
  constructor(private readonly runsService: RunsService) {}

  @Post()
  @Roles('ENGINEER', 'ADMIN')
  @ApiOperation({ summary: 'Create a test run record' })
  @ApiResponse({ status: 201, description: 'Test run created' })
  create(@Body() dto: CreateRunDto) {
    return this.runsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Search and filter test runs with pagination' })
  @ApiResponse({ status: 200, description: 'Paginated list of test runs' })
  findAll(@Query() filter: RunFilterDto) {
    return this.runsService.findAll(filter);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get test run details with artifacts and metrics' })
  @ApiResponse({ status: 200, description: 'Test run details' })
  @ApiResponse({ status: 404, description: 'Test run not found' })
  findOne(@Param('id') id: string) {
    return this.runsService.findOne(id);
  }
}
