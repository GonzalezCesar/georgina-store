import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { UpdateSettingsDto } from './dto/update-settings.dto.js';

export const SETTINGS_ID = 'default';

export const DEFAULT_STORE_SETTINGS = {
  themePreset: 'rosa-pastel',
  backgroundColor: '#FFF7F9',
  primaryColor: '#B84A6B',
  accentColor: '#FCE7F3',
  cardColor: '#FFFFFF',
} as const;

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async getSettings() {
    const settings = await this.prisma.storeSettings.upsert({
      where: { id: SETTINGS_ID },
      update: {},
      create: { id: SETTINGS_ID, ...DEFAULT_STORE_SETTINGS },
    });

    return this.mapSettings(settings);
  }

  async updateSettings(dto: UpdateSettingsDto) {
    const data: Record<string, string> = {};

    if (dto.themePreset !== undefined) data.themePreset = dto.themePreset;
    if (dto.backgroundColor !== undefined) data.backgroundColor = dto.backgroundColor.toUpperCase();
    if (dto.primaryColor !== undefined) data.primaryColor = dto.primaryColor.toUpperCase();
    if (dto.accentColor !== undefined) data.accentColor = dto.accentColor.toUpperCase();
    if (dto.cardColor !== undefined) data.cardColor = dto.cardColor.toUpperCase();

    const settings = await this.prisma.storeSettings.upsert({
      where: { id: SETTINGS_ID },
      update: data,
      create: {
        id: SETTINGS_ID,
        ...DEFAULT_STORE_SETTINGS,
        ...data,
      },
    });

    return this.mapSettings(settings);
  }

  private mapSettings(settings: {
    id: string;
    themePreset: string;
    backgroundColor: string;
    primaryColor: string;
    accentColor: string;
    cardColor: string;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: settings.id,
      themePreset: settings.themePreset,
      backgroundColor: settings.backgroundColor,
      primaryColor: settings.primaryColor,
      accentColor: settings.accentColor,
      cardColor: settings.cardColor,
      createdAt: settings.createdAt,
      updatedAt: settings.updatedAt,
    };
  }
}
