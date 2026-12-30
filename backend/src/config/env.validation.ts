const STORAGE_DRIVERS = ['local', 'cloudinary', 'vercel-blob', 's3'] as const;

const CLOUDINARY_REQUIRED = [
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
] as const;

function nonEmptyString(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function validateEnv(config: Record<string, unknown>): Record<string, unknown> {
  const required = ['DATABASE_URL', 'JWT_SECRET'];
  const missing = required.filter((key) => !nonEmptyString(config[key]));

  if (missing.length > 0) {
    throw new Error(`Faltan variables de entorno requeridas: ${missing.join(', ')}`);
  }

  const jwtSecret = config.JWT_SECRET;
  if (typeof jwtSecret !== 'string' || jwtSecret.trim().length < 32) {
    throw new Error('JWT_SECRET debe tener al menos 32 caracteres');
  }

  const rawDriver = nonEmptyString(config.STORAGE_DRIVER)?.toLowerCase() ?? 'local';
  if (!STORAGE_DRIVERS.includes(rawDriver as (typeof STORAGE_DRIVERS)[number])) {
    throw new Error(
      `STORAGE_DRIVER inválido. Valores permitidos: ${STORAGE_DRIVERS.join(', ')}`,
    );
  }

  if (rawDriver === 'cloudinary') {
    const missingCloudinary = CLOUDINARY_REQUIRED.filter(
      (key) => !nonEmptyString(config[key]),
    );
    if (missingCloudinary.length > 0) {
      throw new Error(
        `Faltan variables de entorno requeridas para Cloudinary (STORAGE_DRIVER=cloudinary): ${missingCloudinary.join(', ')}`,
      );
    }
  }

  if (rawDriver === 'vercel-blob') {
    const hasBlobAuth =
      nonEmptyString(config.BLOB_READ_WRITE_TOKEN) ||
      nonEmptyString(config.BLOB_STORE_ID);
    if (!hasBlobAuth) {
      throw new Error(
        'Faltan variables de entorno requeridas para Vercel Blob (STORAGE_DRIVER=vercel-blob): BLOB_READ_WRITE_TOKEN o BLOB_STORE_ID (con OIDC de Vercel)',
      );
    }
  }

  return config;
}
