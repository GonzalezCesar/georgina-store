import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { STORAGE_DRIVER } from './storage/storage.interface.js';
import type { StorageDriver } from './storage/storage.interface.js';

@Injectable()
export class UploadsService {
  constructor(@Inject(STORAGE_DRIVER) private readonly storage: StorageDriver) {}

  async saveMany(files: Express.Multer.File[]) {
    if (!files?.length) {
      throw new BadRequestException('Debes subir al menos una imagen');
    }

    if (files.length > 10) {
      throw new BadRequestException('Puedes subir un máximo de 10 imágenes');
    }

    const stored = await Promise.all(files.map((file) => this.storage.save(file)));

    return {
      files: stored,
      urls: stored.map((file) => file.url),
    };
  }

  async remove(url: string) {
    await this.storage.remove(url);
  }
}
