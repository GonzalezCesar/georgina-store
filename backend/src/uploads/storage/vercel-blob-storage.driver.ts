import { BadGatewayException } from '@nestjs/common';
import { BlobNotFoundError, del, put } from '@vercel/blob';
import { randomUUID } from 'node:crypto';
import { extname } from 'node:path';
import type { StoredFile, StorageDriver } from './storage.interface.js';

const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const DEFAULT_PREFIX = 'georgina-atelier';
const BLOB_HOST_SUFFIXES = [
  '.public.blob.vercel-storage.com',
  '.private.blob.vercel-storage.com',
];

type VercelBlobConfig = {
  prefix?: string;
};

function isVercelBlobUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === 'https:' &&
      BLOB_HOST_SUFFIXES.some((suffix) => parsed.hostname.endsWith(suffix))
    );
  } catch {
    return false;
  }
}

function errorMessage(error: unknown): string | null {
  return error instanceof Error && error.message ? error.message : null;
}

export class VercelBlobStorageDriver implements StorageDriver {
  private readonly prefix: string;

  constructor(config: VercelBlobConfig = {}) {
    const cleaned = config.prefix?.trim().replace(/^\/+|\/+$/g, '') ?? '';
    this.prefix = cleaned || DEFAULT_PREFIX;
  }

  async save(file: Express.Multer.File): Promise<StoredFile> {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const extension =
      MIME_EXTENSIONS[file.mimetype] ||
      extname(file.originalname ?? '').toLowerCase() ||
      '.jpg';
    const pathname = `${this.prefix}/products/${now.getFullYear()}/${month}/${randomUUID()}${extension}`;

    try {
      const blob = await put(pathname, file.buffer, {
        access: 'public',
        contentType: file.mimetype,
        addRandomSuffix: false,
      });

      return {
        url: blob.url,
        filename: blob.pathname,
      };
    } catch (error) {
      const detail = errorMessage(error);
      throw new BadGatewayException(
        `No se pudo subir la imagen a Vercel Blob${detail ? `: ${detail}` : ''}`,
      );
    }
  }

  async remove(url: string): Promise<void> {
    if (!isVercelBlobUrl(url)) return;

    try {
      await del(url);
    } catch (error) {
      if (error instanceof BlobNotFoundError) return;

      const detail = errorMessage(error);
      throw new BadGatewayException(
        `No se pudo eliminar la imagen de Vercel Blob${detail ? `: ${detail}` : ''}`,
      );
    }
  }
}
