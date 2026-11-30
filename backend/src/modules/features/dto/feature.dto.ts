import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateFeatureDto {
  @ApiProperty({ example: 'BSM' })
  @IsString()
  code: string;

  @ApiProperty({ example: 'Blind Spot Monitoring' })
  @IsString()
  displayName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 'Lateral Assistance' })
  @IsOptional()
  @IsString()
  featureFamily?: string;
}
