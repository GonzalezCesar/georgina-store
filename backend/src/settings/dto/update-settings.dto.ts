import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

const HEX_COLOR = /^#[0-9A-Fa-f]{6}$/;
const PRESET_ID = /^[a-z0-9-]+$/;

export class UpdateSettingsDto {
  @ApiPropertyOptional({ example: 'rosa-pastel' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(40)
  @Matches(PRESET_ID, {
    message: 'themePreset solo puede tener minúsculas, números y guiones',
  })
  themePreset?: string;

  @ApiPropertyOptional({ example: '#FFF7F9' })
  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR, { message: 'backgroundColor debe ser un color hexadecimal #RRGGBB' })
  backgroundColor?: string;

  @ApiPropertyOptional({ example: '#B84A6B' })
  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR, { message: 'primaryColor debe ser un color hexadecimal #RRGGBB' })
  primaryColor?: string;

  @ApiPropertyOptional({ example: '#FCE7F3' })
  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR, { message: 'accentColor debe ser un color hexadecimal #RRGGBB' })
  accentColor?: string;

  @ApiPropertyOptional({ example: '#FFFFFF' })
  @IsOptional()
  @IsString()
  @Matches(HEX_COLOR, { message: 'cardColor debe ser un color hexadecimal #RRGGBB' })
  cardColor?: string;
}
