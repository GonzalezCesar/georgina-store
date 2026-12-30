export type StoredFile = {
  url: string;
  filename: string;
};

export interface StorageDriver {
  save(file: Express.Multer.File): Promise<StoredFile>;
  remove(url: string): Promise<void>;
}

export const STORAGE_DRIVER = Symbol('STORAGE_DRIVER');
