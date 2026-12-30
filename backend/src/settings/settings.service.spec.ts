import { describe, expect, it, vi } from 'vitest';
import { SettingsService, SETTINGS_ID } from './settings.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

function createService() {
  const prisma = {
    storeSettings: {
      upsert: vi.fn(),
    },
  };
  const service = new SettingsService(prisma as unknown as PrismaService);
  return { service, prisma };
}

const storedSettings = {
  id: SETTINGS_ID,
  themePreset: 'rosa-pastel',
  backgroundColor: '#FFF7F9',
  primaryColor: '#B84A6B',
  accentColor: '#FCE7F3',
  cardColor: '#FFFFFF',
  createdAt: new Date('2026-12-09T00:00:00.000Z'),
  updatedAt: new Date('2026-12-09T00:00:00.000Z'),
};

describe('SettingsService', () => {
  it('creates the default row when reading settings for the first time', async () => {
    const { service, prisma } = createService();
    prisma.storeSettings.upsert.mockResolvedValue(storedSettings);

    const result = await service.getSettings();

    expect(prisma.storeSettings.upsert).toHaveBeenCalledWith({
      where: { id: SETTINGS_ID },
      update: {},
      create: {
        id: SETTINGS_ID,
        themePreset: 'rosa-pastel',
        backgroundColor: '#FFF7F9',
        primaryColor: '#B84A6B',
        accentColor: '#FCE7F3',
        cardColor: '#FFFFFF',
      },
    });
    expect(result).toMatchObject({
      themePreset: 'rosa-pastel',
      backgroundColor: '#FFF7F9',
      primaryColor: '#B84A6B',
    });
  });

  it('normalizes colors to uppercase when updating', async () => {
    const { service, prisma } = createService();
    prisma.storeSettings.upsert.mockResolvedValue({
      ...storedSettings,
      themePreset: 'lavanda',
      primaryColor: '#7656AE',
    });

    await service.updateSettings({
      themePreset: 'lavanda',
      primaryColor: '#7656ae',
    });

    expect(prisma.storeSettings.upsert).toHaveBeenCalledWith({
      where: { id: SETTINGS_ID },
      update: { themePreset: 'lavanda', primaryColor: '#7656AE' },
      create: expect.objectContaining({
        id: SETTINGS_ID,
        themePreset: 'lavanda',
        primaryColor: '#7656AE',
        backgroundColor: '#FFF7F9',
      }),
    });
  });
});
