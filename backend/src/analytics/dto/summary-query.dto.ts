import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';

export class SummaryQueryDto {
  @ApiPropertyOptional({ description: 'Fecha inicial ISO' })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ description: 'Fecha final ISO' })
  @IsOptional()
  @IsDateString()
  to?: string;
}
