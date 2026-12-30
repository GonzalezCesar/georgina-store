import { extname, join, resolve } from 'node:path';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import type { StoredFile, StorageDriver } from './storage.interface.js';

const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const VERCEL_TMP_UPLOAD_ROOT = '/tmp/uploads';

function isVercelRuntime(): boolean {
  return process.env.VERCEL === '1';
}

function isTmpPath(path: string): boolean {
  return path === '/tmp' || path.startsWith('/tmp/');
}

export function getUploadRoot(): string {
  const configured = process.env.UPLOAD_DIR?.trim();

  if (isVercelRuntime()) {
    return configured && isTmpPath(configured) ? configured : VERCEL_TMP_UPLOAD_ROOT;
  }

  const target = configured || './uploads';
  return target.startsWith('/') ? target : resolve(process.cwd(), target);
}

export class LocalStorageDriver implements StorageDriver {
  async save(file: Express.Multer.File): Promise<StoredFile> {
    const now = new Date();
    const folder = join(
      getUploadRoot(),
      'products',
      String(now.getFullYear()),
      String(now.getMonth() + 1).padStart(2, '0'),
    );
    await mkdir(folder, { recursive: true });

    const extension =
      MIME_EXTENSIONS[file.mimetype] || extname(file.originalname ?? '').toLowerCase() || '.jpg';
    const filename = `${randomUUID()}${extension}`;
    await writeFile(join(folder, filename), file.buffer);

    return {
      url: `/uploads/products/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${filename}`,
      filename,
    };
  }

  async remove(url: string): Promise<void> {
    if (!url.startsWith('/uploads/') || url.startsWith('/uploads/seed/')) return;

    const relative = url.replace(/^\/uploads\//, '');
    const absolute = resolve(getUploadRoot(), relative);
    const root = resolve(getUploadRoot());

    if (!absolute.startsWith(`${root}/`)) return;

    try {
      await unlink(absolute);
    } catch {
      // The file may already be gone; deleting an image should not fail the request.
    }
  }
}
