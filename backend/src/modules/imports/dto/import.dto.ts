import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateImportDto {
  @ApiPropertyOptional({ description: 'Target workspace ID' })
  @IsOptional()
  @IsString()
  workspaceId?: string;
}

export class ImportJobResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  packageId: string;

  @ApiProperty()
  schemaVersion: string;

  @ApiProperty({
    enum: [
      'uploaded',
      'validating',
      'processing',
      'ready',
      'partial',
      'rejected',
      'failed',
    ],
  })
  state: string;

  @ApiProperty()
  acceptedRunsCount: number;

  @ApiProperty()
  rejectedFilesCount: number;

  @ApiProperty()
  warningsCount: number;

  @ApiProperty()
  createdAt: Date;
}
