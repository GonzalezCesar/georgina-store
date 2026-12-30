import { BadGatewayException } from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  put: vi.fn(),
  del: vi.fn(),
}));

vi.mock('@vercel/blob', () => ({
  put: mocks.put,
  del: mocks.del,
  BlobNotFoundError: class BlobNotFoundError extends Error {},
}));

import { VercelBlobStorageDriver } from './vercel-blob-storage.driver.js';

function createFile(overrides: Partial<Express.Multer.File> = {}): Express.Multer.File {
  return {
    buffer: Buffer.from('fake-image-bytes'),
    mimetype: 'image/jpeg',
    originalname: 'producto.jpg',
    ...overrides,
  } as Express.Multer.File;
}

describe('VercelBlobStorageDriver', () => {
  afterEach(() => {
    mocks.put.mockReset();
    mocks.del.mockReset();
  });

  it('uploads the image buffer as a public blob under the configured prefix', async () => {
    mocks.put.mockResolvedValue({
      url: 'https://store.public.blob.vercel-storage.com/georgina-atelier/products/2026/12/uuid.jpg',
      pathname: 'georgina-atelier/products/2026/12/uuid.jpg',
      downloadUrl: 'https://store.public.blob.vercel-storage.com/georgina-atelier/products/2026/12/uuid.jpg?download=1',
      contentType: 'image/jpeg',
      contentDisposition: 'inline',
      etag: '"etag"',
    });

    const driver = new VercelBlobStorageDriver({ prefix: 'georgina-atelier' });
    const result = await driver.save(createFile());

    expect(result).toEqual({
      url: 'https://store.public.blob.vercel-storage.com/georgina-atelier/products/2026/12/uuid.jpg',
      filename: 'georgina-atelier/products/2026/12/uuid.jpg',
    });

    expect(mocks.put).toHaveBeenCalledTimes(1);
    const [pathname, body, options] = mocks.put.mock.calls[0] as [
      string,
      Buffer,
      Record<string, unknown>,
    ];
    expect(pathname).toMatch(
      /^georgina-atelier\/products\/\d{4}\/\d{2}\/[0-9a-f-]{36}\.jpg$/,
    );
    expect(body).toBeInstanceOf(Buffer);
    expect(options).toEqual({
      access: 'public',
      contentType: 'image/jpeg',
      addRandomSuffix: false,
    });
  });

  it('uses the default prefix and extension when missing', async () => {
    mocks.put.mockResolvedValue({
      url: 'https://store.public.blob.vercel-storage.com/georgina-atelier/products/2026/12/uuid.png',
      pathname: 'georgina-atelier/products/2026/12/uuid.png',
    });

    const driver = new VercelBlobStorageDriver();
    await driver.save(createFile({ mimetype: 'image/png', originalname: '' }));

    const [pathname] = mocks.put.mock.calls[0] as [string];
    expect(pathname).toMatch(
      /^georgina-atelier\/products\/\d{4}\/\d{2}\/[0-9a-f-]{36}\.png$/,
    );
  });

  it('throws a BadGatewayException when the upload fails', async () => {
    mocks.put.mockRejectedValue(new Error('Invalid token'));

    const driver = new VercelBlobStorageDriver();
    await expect(driver.save(createFile())).rejects.toBeInstanceOf(BadGatewayException);
    await expect(driver.save(createFile())).rejects.toThrow('Invalid token');
  });

  it('deletes Vercel Blob URLs and ignores foreign or local URLs', async () => {
    mocks.del.mockResolvedValue(undefined);
    const driver = new VercelBlobStorageDriver();
    const blobUrl =
      'https://store.public.blob.vercel-storage.com/georgina-atelier/products/2026/12/uuid.jpg';

    await driver.remove(blobUrl);
    await driver.remove('/uploads/seed/vestido-aurora-1.jpg');
    await driver.remove('https://example.com/image.jpg');

    expect(mocks.del).toHaveBeenCalledTimes(1);
    expect(mocks.del).toHaveBeenCalledWith(blobUrl);
  });

  it('wraps deletion errors in a BadGatewayException', async () => {
    mocks.del.mockRejectedValue(new Error('Blob API unavailable'));

    const driver = new VercelBlobStorageDriver();
    await expect(
      driver.remove(
        'https://store.public.blob.vercel-storage.com/georgina-atelier/products/2026/12/uuid.jpg',
      ),
    ).rejects.toBeInstanceOf(BadGatewayException);
  });
});
