import { describe, expect, it } from 'vitest';
import { validateEnv } from './env.validation.js';

const baseEnv = {
  DATABASE_URL: 'postgresql://user:password@localhost:5432/georgina_atelier',
  JWT_SECRET: 'a-secret-with-at-least-thirty-two-characters',
};

describe('validateEnv', () => {
  it('requires DATABASE_URL and JWT_SECRET', () => {
    expect(() => validateEnv({})).toThrow(
      'Faltan variables de entorno requeridas: DATABASE_URL, JWT_SECRET',
    );
  });

  it('enforces a minimum JWT_SECRET length', () => {
    expect(() =>
      validateEnv({ ...baseEnv, JWT_SECRET: 'too-short' }),
    ).toThrow('JWT_SECRET debe tener al menos 32 caracteres');
  });

  it('accepts local storage without Cloudinary variables', () => {
    const config = { ...baseEnv, STORAGE_DRIVER: 'local' };
    expect(validateEnv(config)).toBe(config);
    expect(validateEnv({ ...baseEnv })).toMatchObject(baseEnv);
  });

  it('lists the required Cloudinary variables only when that driver is active', () => {
    expect(() =>
      validateEnv({ ...baseEnv, STORAGE_DRIVER: 'cloudinary' }),
    ).toThrow(
      'Faltan variables de entorno requeridas para Cloudinary (STORAGE_DRIVER=cloudinary): CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET',
    );

    const cloudinaryConfig = {
      ...baseEnv,
      STORAGE_DRIVER: 'cloudinary',
      CLOUDINARY_CLOUD_NAME: 'demo',
      CLOUDINARY_API_KEY: 'key',
      CLOUDINARY_API_SECRET: 'secret',
    };
    expect(validateEnv(cloudinaryConfig)).toBe(cloudinaryConfig);
  });

  it('accepts vercel-blob with OIDC store id or a read-write token', () => {
    const withStoreId = {
      ...baseEnv,
      STORAGE_DRIVER: 'vercel-blob',
      BLOB_STORE_ID: 'store_123',
    };
    expect(validateEnv(withStoreId)).toBe(withStoreId);

    const withToken = {
      ...baseEnv,
      STORAGE_DRIVER: 'vercel-blob',
      BLOB_READ_WRITE_TOKEN: 'vercel_blob_rw_token',
    };
    expect(validateEnv(withToken)).toBe(withToken);
  });

  it('requires Vercel Blob authentication only when that driver is active', () => {
    expect(() =>
      validateEnv({ ...baseEnv, STORAGE_DRIVER: 'vercel-blob' }),
    ).toThrow(
      'Faltan variables de entorno requeridas para Vercel Blob (STORAGE_DRIVER=vercel-blob): BLOB_READ_WRITE_TOKEN o BLOB_STORE_ID (con OIDC de Vercel)',
    );

    expect(validateEnv({ ...baseEnv, STORAGE_DRIVER: 'local' })).toMatchObject(baseEnv);
  });

  it('does not require AWS variables for the local driver', () => {
    expect(validateEnv({ ...baseEnv, STORAGE_DRIVER: 'LOCAL' })).toMatchObject(baseEnv);
  });

  it('rejects unknown storage drivers', () => {
    expect(() =>
      validateEnv({ ...baseEnv, STORAGE_DRIVER: 'unknown' }),
    ).toThrow(
      'STORAGE_DRIVER inválido. Valores permitidos: local, cloudinary, vercel-blob, s3',
    );
  });
});
