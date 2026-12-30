import { NotImplementedException } from '@nestjs/common';
import type { StoredFile, StorageDriver } from './storage.interface.js';

/**
 * Placeholder adapter. Configure Cloudinary credentials and implement this class
 * to switch STORAGE_DRIVER=cloudinary without touching the rest of the app.
 */
export class CloudinaryStorageDriver implements StorageDriver {
  async save(_file: Express.Multer.File): Promise<StoredFile> {
    throw new NotImplementedException(
      'El almacenamiento en Cloudinary aún no está implementado. Usa STORAGE_DRIVER=local o completa CloudinaryStorageDriver.',
    );
  }

  async remove(_url: string): Promise<void> {
    return;
  }
}
