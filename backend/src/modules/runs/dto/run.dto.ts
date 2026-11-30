import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto.js';

export const TEST_OUTCOMES = [
  'passed',
  'failed',
  'blocked',
  'inconclusive',
  'not_evaluated',
  'unknown',
  'source_specific',
] as const;

export class CreateRunDto {
  @ApiProperty({ example: 'RUN-BSM-2026-0001' })
  @IsString()
  runId: string;

  @ApiProperty()
  @IsUUID()
  campaignId: string;

  @ApiProperty()
  @IsUUID()
  featureId: string;

  @ApiProperty({ example: 'HIL' })
  @IsString()
  environment: string;

  @ApiPropertyOptional({ example: 'SW-2026.47.1' })
  @IsOptional()
  @IsString()
  softwareBuild?: string;

  @ApiPropertyOptional({ example: 'EVA2-Proto-04' })
  @IsOptional()
  @IsString()
  vehiclePlatform?: string;

  @ApiPropertyOptional({ enum: TEST_OUTCOMES, default: 'unknown' })
  @IsOptional()
  @IsEnum(TEST_OUTCOMES)
  sourceOutcome?: (typeof TEST_OUTCOMES)[number];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  rawOutcome?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  sourceSystem?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  startedAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  endedAt?: string;
}

export class RunFilterDto extends PaginationDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  campaignId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  featureId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  environment?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  softwareBuild?: string;

  @ApiPropertyOptional({ enum: TEST_OUTCOMES })
  @IsOptional()
  @IsEnum(TEST_OUTCOMES)
  sourceOutcome?: (typeof TEST_OUTCOMES)[number];
}
