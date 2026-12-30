import { BadGatewayException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import { extname } from 'node:path';
import type { StorageDriver, StoredFile } from './storage.interface.js';

const MIME_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const REQUEST_TIMEOUT_MS = 30_000;

type CloudinaryConfig = {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
  folder?: string;
};

type CloudinaryUploadResponse = {
  secure_url?: string;
  public_id?: string;
};

function signParams(params: Record<string, string>, apiSecret: string): string {
  const payload = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  return createHash('sha1').update(`${payload}${apiSecret}`).digest('hex');
}

function extractPublicId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== 'res.cloudinary.com') return null;

    const marker = '/image/upload/';
    const markerIndex = parsed.pathname.indexOf(marker);
    if (markerIndex === -1) return null;

    let publicId = decodeURIComponent(parsed.pathname.slice(markerIndex + marker.length));
    publicId = publicId.replace(/^v\d+\//, '');
    publicId = publicId.replace(/\.[^./]+$/, '');
    return publicId || null;
  } catch {
    return null;
  }
}

async function readErrorMessage(response: Response): Promise<string | null> {
  try {
    const payload = (await response.json()) as { error?: { message?: string } };
    return payload.error?.message ?? null;
  } catch {
    return null;
  }
}

export class CloudinaryStorageDriver implements StorageDriver {
  private readonly cloudName: string;
  private readonly apiKey: string;
  private readonly apiSecret: string;
  private readonly folder: string;

  constructor(config: CloudinaryConfig) {
    const missing = [
      !config.cloudName ? 'CLOUDINARY_CLOUD_NAME' : null,
      !config.apiKey ? 'CLOUDINARY_API_KEY' : null,
      !config.apiSecret ? 'CLOUDINARY_API_SECRET' : null,
    ].filter((value): value is string => value !== null);

    if (missing.length > 0) {
      throw new Error(
        `CloudinaryStorageDriver requiere: ${missing.join(', ')}`,
      );
    }

    this.cloudName = config.cloudName;
    this.apiKey = config.apiKey;
    this.apiSecret = config.apiSecret;
    this.folder = (config.folder?.trim() || 'georgina-atelier').replace(/^\/+|\/+$/g, '');
  }

  private get uploadUrl(): string {
    return `https://api.cloudinary.com/v1_1/${encodeURIComponent(this.cloudName)}/image/upload`;
  }

  private get destroyUrl(): string {
    return `https://api.cloudinary.com/v1_1/${encodeURIComponent(this.cloudName)}/image/destroy`;
  }

  async save(file: Express.Multer.File): Promise<StoredFile> {
    const now = new Date();
    const timestamp = Math.floor(now.getTime() / 1000).toString();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const folder = `${this.folder}/products/${now.getFullYear()}/${month}`;
    const params: Record<string, string> = { folder, timestamp };

    const extension =
      MIME_EXTENSIONS[file.mimetype] ||
      extname(file.originalname ?? '').toLowerCase() ||
      '.jpg';
    const filename = `${randomUUID()}${extension}`;

    const form = new FormData();
    form.append(
      'file',
      new Blob([new Uint8Array(file.buffer)], { type: file.mimetype }),
      filename,
    );
    form.append('api_key', this.apiKey);
    form.append('timestamp', timestamp);
    form.append('folder', folder);
    form.append('signature', signParams(params, this.apiSecret));

    const response = await fetch(this.uploadUrl, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      const detail = await readErrorMessage(response);
      throw new BadGatewayException(
        `No se pudo subir la imagen a Cloudinary${detail ? `: ${detail}` : ''}`,
      );
    }

    const data = (await response.json()) as CloudinaryUploadResponse;
    if (!data.secure_url) {
      throw new BadGatewayException('Cloudinary no devolvió la URL de la imagen');
    }

    return {
      url: data.secure_url,
      filename: data.public_id ?? filename,
    };
  }

  async remove(url: string): Promise<void> {
    const publicId = extractPublicId(url);
    if (!publicId) return;

    const timestamp = Math.floor(Date.now() / 1000).toString();
    const params = { public_id: publicId, timestamp };

    const form = new FormData();
    form.append('api_key', this.apiKey);
    form.append('timestamp', timestamp);
    form.append('public_id', publicId);
    form.append('signature', signParams(params, this.apiSecret));

    const response = await fetch(this.destroyUrl, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });

    if (!response.ok) {
      const detail = await readErrorMessage(response);
      throw new BadGatewayException(
        `No se pudo eliminar la imagen de Cloudinary${detail ? `: ${detail}` : ''}`,
      );
    }
  }
}
