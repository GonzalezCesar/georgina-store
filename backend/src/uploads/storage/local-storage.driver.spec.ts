import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { getUploadRoot } from './local-storage.driver.js';

describe('getUploadRoot', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('uses /tmp/uploads on Vercel even if UPLOAD_DIR points to the project', () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('UPLOAD_DIR', './uploads');

    expect(getUploadRoot()).toBe('/tmp/uploads');
  });

  it('allows an explicit /tmp directory on Vercel', () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('UPLOAD_DIR', '/tmp/georgina-uploads');

    expect(getUploadRoot()).toBe('/tmp/georgina-uploads');
  });

  it('keeps the local project directory outside Vercel', () => {
    vi.stubEnv('VERCEL', '');
    vi.stubEnv('UPLOAD_DIR', './uploads');

    expect(getUploadRoot()).toBe(resolve(process.cwd(), 'uploads'));
  });
});
