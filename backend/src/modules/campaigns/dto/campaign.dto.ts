import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional, IsString } from 'class-validator';
import { PaginationDto } from '../../../common/dto/pagination.dto.js';

export class CreateCampaignDto {
  @ApiProperty({ example: 'CAMP-2026-BSM-01' })
  @IsString()
  externalId: string;

  @ApiProperty({ example: 'BSM Highway Validation Q4' })
  @IsString()
  name: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  objective?: string;

  @ApiPropertyOptional({ example: 'EVA2' })
  @IsOptional()
  @IsString()
  platform?: string;

  @ApiPropertyOptional({ example: 'ADTF' })
  @IsOptional()
  @IsString()
  sourceSystem?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  timeWindowStart?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  timeWindowEnd?: string;
}

export class CampaignFilterDto extends PaginationDto {
  @ApiPropertyOptional({ description: 'Search by name or externalId' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  platform?: string;
}
