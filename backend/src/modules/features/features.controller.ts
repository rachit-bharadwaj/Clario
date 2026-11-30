import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/auth.decorators.js';
import { CreateFeatureDto } from './dto/feature.dto.js';
import { FeaturesService } from './features.service.js';

@ApiTags('features')
@ApiBearerAuth()
@Controller('features')
export class FeaturesController {
  constructor(private readonly featuresService: FeaturesService) {}

  @Post()
  @Roles('ENGINEER', 'ADMIN')
  @ApiOperation({ summary: 'Register an ADAS feature (e.g. BSM, CWA, LDP, CMSR)' })
  @ApiResponse({ status: 201, description: 'Feature created' })
  create(@Body() dto: CreateFeatureDto) {
    return this.featuresService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all configured ADAS features' })
  @ApiResponse({ status: 200, description: 'List of ADAS features' })
  findAll() {
    return this.featuresService.findAll();
  }

  @Get(':code/summary')
  @ApiOperation({ summary: 'Get feature-level aggregate summary' })
  @ApiResponse({ status: 200, description: 'Feature summary' })
  @ApiResponse({ status: 404, description: 'Feature not found' })
  getSummary(@Param('code') code: string) {
    return this.featuresService.getSummary(code);
  }
}
