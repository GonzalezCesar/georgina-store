import { createHash } from 'node:crypto';
import { BadGatewayException } from '@nestjs/common';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CloudinaryStorageDriver } from './cloudinary-storage.driver.js';

const config = {
  cloudName: 'demo-cloud',
  apiKey: 'demo-key',
  apiSecret: 'demo-secret',
  folder: 'georgina-atelier',
};

function createFile(): Express.Multer.File {
  return {
    buffer: Buffer.from('fake-image-bytes'),
    mimetype: 'image/jpeg',
    originalname: 'producto.jpg',
  } as Express.Multer.File;
}

function sign(params: Record<string, string>): string {
  const payload = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  return createHash('sha1').update(`${payload}${config.apiSecret}`).digest('hex');
}

function stringEntry(form: FormData, key: string): string {
  const value = form.get(key);
  if (typeof value !== 'string') {
    throw new Error(`Expected FormData entry "${key}" to be a string`);
  }
  return value;
}

describe('CloudinaryStorageDriver', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('uploads the image buffer to Cloudinary with a signed request', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          secure_url:
            'https://res.cloudinary.com/demo-cloud/image/upload/v1700000000/georgina-atelier/products/2026/12/uuid.jpg',
          public_id: 'georgina-atelier/products/2026/12/uuid',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const driver = new CloudinaryStorageDriver(config);
    const result = await driver.save(createFile());

    expect(result).toEqual({
      url: 'https://res.cloudinary.com/demo-cloud/image/upload/v1700000000/georgina-atelier/products/2026/12/uuid.jpg',
      filename: 'georgina-atelier/products/2026/12/uuid',
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.cloudinary.com/v1_1/demo-cloud/image/upload');
    expect(init.method).toBe('POST');

    const form = init.body as FormData;
    const timestamp = stringEntry(form, 'timestamp');
    const folder = stringEntry(form, 'folder');
    expect(folder).toMatch(/^georgina-atelier\/products\/\d{4}\/\d{2}$/);
    expect(form.get('api_key')).toBe(config.apiKey);
    expect(form.get('signature')).toBe(sign({ folder, timestamp }));

    const uploadedFile = form.get('file');
    expect(uploadedFile).toBeInstanceOf(Blob);
    expect((uploadedFile as File).type).toBe('image/jpeg');
  });

  it('throws a BadGatewayException when Cloudinary rejects the upload', async () => {
    const fetchMock = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response(JSON.stringify({ error: { message: 'Invalid credentials' } }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const driver = new CloudinaryStorageDriver(config);
    await expect(driver.save(createFile())).rejects.toBeInstanceOf(BadGatewayException);
    await expect(driver.save(createFile())).rejects.toThrow('Invalid credentials');
  });

  it('destroys the matching Cloudinary asset when removing an uploaded URL', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ result: 'ok' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const driver = new CloudinaryStorageDriver(config);
    await driver.remove(
      'https://res.cloudinary.com/demo-cloud/image/upload/v1700000000/georgina-atelier/products/2026/12/uuid.jpg',
    );

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://api.cloudinary.com/v1_1/demo-cloud/image/destroy');

    const form = init.body as FormData;
    const timestamp = stringEntry(form, 'timestamp');
    const publicId = stringEntry(form, 'public_id');
    expect(publicId).toBe('georgina-atelier/products/2026/12/uuid');
    expect(form.get('api_key')).toBe(config.apiKey);
    expect(form.get('signature')).toBe(sign({ public_id: publicId, timestamp }));
  });

  it('ignores URLs that do not belong to Cloudinary', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const driver = new CloudinaryStorageDriver(config);
    await driver.remove('/uploads/seed/vestido-aurora-1.jpg');
    await driver.remove('https://example.com/image.jpg');

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
