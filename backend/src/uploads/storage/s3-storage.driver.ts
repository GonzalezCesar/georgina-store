import { NotImplementedException } from '@nestjs/common';
import type { StoredFile, StorageDriver } from './storage.interface.js';

/**
 * Placeholder adapter. Configure AWS credentials and implement this class
 * to switch STORAGE_DRIVER=s3 without touching the rest of the app.
 */
export class S3StorageDriver implements StorageDriver {
  async save(_file: Express.Multer.File): Promise<StoredFile> {
    throw new NotImplementedException(
      'El almacenamiento en S3 aún no está implementado. Usa STORAGE_DRIVER=local o completa S3StorageDriver.',
    );
  }

  async remove(_url: string): Promise<void> {
    return;
  }
}
