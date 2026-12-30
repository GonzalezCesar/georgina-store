import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { UploadsController } from './uploads.controller.js';
import { UploadsService } from './uploads.service.js';
import { STORAGE_DRIVER } from './storage/storage.interface.js';
import { LocalStorageDriver } from './storage/local-storage.driver.js';
import { CloudinaryStorageDriver } from './storage/cloudinary-storage.driver.js';
import { VercelBlobStorageDriver } from './storage/vercel-blob-storage.driver.js';
import { S3StorageDriver } from './storage/s3-storage.driver.js';

@Module({
  imports: [
    MulterModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const maxMb = Number(config.get<string>('MAX_FILE_SIZE_MB') ?? 4);
        return {
          storage: memoryStorage(),
          limits: {
            fileSize: (Number.isFinite(maxMb) ? maxMb : 4) * 1024 * 1024,
            files: 10,
          },
        };
      },
    }),
  ],
  controllers: [UploadsController],
  providers: [
    UploadsService,
    {
      provide: STORAGE_DRIVER,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const driver = (config.get<string>('STORAGE_DRIVER') ?? 'local')
          .trim()
          .toLowerCase();
        if (driver === 'cloudinary') {
          return new CloudinaryStorageDriver({
            cloudName: config.getOrThrow<string>('CLOUDINARY_CLOUD_NAME'),
            apiKey: config.getOrThrow<string>('CLOUDINARY_API_KEY'),
            apiSecret: config.getOrThrow<string>('CLOUDINARY_API_SECRET'),
            folder: config.get<string>('CLOUDINARY_FOLDER'),
          });
        }
        if (driver === 'vercel-blob') {
          return new VercelBlobStorageDriver({
            prefix: config.get<string>('BLOB_PREFIX'),
          });
        }
        if (driver === 's3') return new S3StorageDriver();
        return new LocalStorageDriver();
      },
    },
  ],
  exports: [UploadsService, STORAGE_DRIVER],
})
export class UploadsModule {}
