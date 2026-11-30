import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/auth.decorators.js';
import {
  CurrentUser,
  type AuthUser,
} from '../auth/decorators/current-user.decorator.js';
import { CampaignsService } from './campaigns.service.js';
import { CampaignFilterDto, CreateCampaignDto } from './dto/campaign.dto.js';

@ApiTags('campaigns')
@ApiBearerAuth()
@Controller('campaigns')
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Post()
  @Roles('ENGINEER', 'ADMIN')
  @ApiOperation({ summary: 'Create a validation campaign' })
  @ApiResponse({ status: 201, description: 'Campaign created' })
  create(@Body() dto: CreateCampaignDto, @CurrentUser() user: AuthUser) {
    return this.campaignsService.create(dto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'List campaigns with search, filter, and pagination' })
  @ApiResponse({ status: 200, description: 'Paginated list of campaigns' })
  findAll(@Query() filter: CampaignFilterDto) {
    return this.campaignsService.findAll(filter);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get campaign details by ID' })
  @ApiResponse({ status: 200, description: 'Campaign details' })
  @ApiResponse({ status: 404, description: 'Campaign not found' })
  findOne(@Param('id') id: string) {
    return this.campaignsService.findOne(id);
  }

  @Get(':id/summary')
  @ApiOperation({ summary: 'Get campaign KPI and outcome summary' })
  @ApiResponse({ status: 200, description: 'Campaign summary with provenance' })
  getSummary(@Param('id') id: string) {
    return this.campaignsService.getSummary(id);
  }
}
