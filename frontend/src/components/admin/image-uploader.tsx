'use client';

import { useId, useRef, useState } from 'react';
import { ProductImage } from '@/components/store/product-image';
import { useToast } from '@/components/providers/toast-provider';
import { Button, Input } from '@/components/ui/primitives';
import { GripIcon, PlusIcon, TrashIcon, UploadIcon } from '@/components/ui/icons';
import { ApiError, uploadImages } from '@/lib/api';
import { cn } from '@/lib/utils';

export type DraftImage = { url: string };

export function ImageUploader({
  images,
  onChange,
  token,
  max = 10,
}: {
  images: DraftImage[];
  onChange: (images: DraftImage[]) => void;
  token: string;
  max?: number;
}) {
  const { toast } = useToast();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [urlInput, setUrlInput] = useState('');

  const addFiles = async (files: FileList | File[]) => {
    const list = Array.from(files);
    if (list.length === 0) return;

    const remaining = max - images.length;
    if (remaining <= 0) {
      toast(`Puedes subir un máximo de ${max} imágenes`, 'error');
      return;
    }

    const valid = list.slice(0, remaining).filter((file) => {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        toast(`"${file.name}" no es JPG, PNG o WEBP`, 'error');
        return false;
      }
      if (file.size > 4 * 1024 * 1024) {
        toast(`"${file.name}" supera los 4 MB`, 'error');
        return false;
      }
      return true;
    });

    if (valid.length === 0) return;

    setUploading(true);
    const added: DraftImage[] = [];
    let failed = 0;
    let lastError: string | null = null;
    try {
      // Vercel Functions aceptan hasta 4.5 MB por petición: subimos una imagen
      // por request para no superar el límite al seleccionar varias.
      for (const file of valid) {
        try {
          const result = await uploadImages([file], token);
          added.push(...result.urls.map((url) => ({ url })));
          onChange([...images, ...added]);
        } catch (error) {
          failed += 1;
          lastError =
            error instanceof ApiError ? error.message : 'No pudimos subir la imagen';
        }
      }

      if (added.length > 0) toast(`${added.length} imagen(es) añadida(s)`);
      if (failed > 0) {
        toast(lastError ?? `No pudimos subir ${failed} imagen(es)`, 'error');
      }
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    const next = [...images];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  };

  const remove = (index: number) => {
    onChange(images.filter((_, imageIndex) => imageIndex !== index));
  };

  const addUrl = () => {
    const value = urlInput.trim();
    if (!value) return;
    if (images.length >= max) {
      toast(`Puedes añadir un máximo de ${max} imágenes`, 'error');
      return;
    }
    if (!/^(https?:\/\/|\/)/.test(value)) {
      toast('La URL debe comenzar por http(s):// o /', 'error');
      return;
    }
    onChange([...images, { url: value }]);
    setUrlInput('');
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragOver(false);
          void addFiles(event.dataTransfer.files);
        }}
        className={cn(
          'rounded-3xl border-2 border-dashed px-5 py-8 text-center transition',
          dragOver
            ? 'border-brand-500 bg-brand-100/60'
            : 'border-brand-200 bg-brand-50/50',
        )}
      >
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-white text-brand-600 shadow-sm">
          <UploadIcon className="h-6 w-6" />
        </span>
        <p className="mt-3 text-sm font-medium text-ink-900">
          Arrastra tus fotos aquí o selecciónalas
        </p>
        <p className="mt-1 text-xs text-ink-400">
          JPG, PNG o WEBP · máximo 4 MB por archivo · hasta {max} imágenes
        </p>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          onChange={(event) => {
            if (event.target.files) void addFiles(event.target.files);
          }}
        />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="mt-4"
          disabled={uploading || images.length >= max}
          onClick={() => document.getElementById(inputId)?.click()}
        >
          {uploading ? 'Subiendo...' : 'Elegir imágenes'}
        </Button>
      </div>

      <div className="flex gap-2">
        <Input
          value={urlInput}
          onChange={(event) => setUrlInput(event.target.value)}
          placeholder="O pega una URL de imagen"
          className="h-10"
        />
        <Button type="button" variant="outline" size="sm" onClick={addUrl}>
          <PlusIcon className="h-4 w-4" />
          Añadir
        </Button>
      </div>

      {images.length > 0 ? (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {images.map((image, index) => (
            <div
              key={`${image.url}-${index}`}
              draggable
              onDragStart={() => setDragIndex(index)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                if (dragIndex !== null) move(dragIndex, index);
                setDragIndex(null);
              }}
              className="group relative overflow-hidden rounded-xl border border-brand-100 bg-white"
            >
              <div className="aspect-[3/4]">
                <ProductImage src={image.url} alt={`Imagen ${index + 1}`} className="h-full w-full" />
              </div>
              {index === 0 ? (
                <span className="absolute left-1 top-1 rounded-full bg-brand-600 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                  Principal
                </span>
              ) : null}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-0.5 bg-ink-900/60 p-1 opacity-0 transition group-hover:opacity-100">
                <button
                  type="button"
                  onClick={() => move(index, index - 1)}
                  disabled={index === 0}
                  className="grid h-6 w-6 place-items-center rounded text-[10px] text-white hover:bg-white/20 disabled:opacity-30"
                  aria-label="Mover antes"
                >
                  ←
                </button>
                <span className="grid h-6 w-6 place-items-center text-white/70" title="Arrastra para reordenar">
                  <GripIcon className="h-3.5 w-3.5" />
                </span>
                <button
                  type="button"
                  onClick={() => move(index, index + 1)}
                  disabled={index === images.length - 1}
                  className="grid h-6 w-6 place-items-center rounded text-[10px] text-white hover:bg-white/20 disabled:opacity-30"
                  aria-label="Mover después"
                >
                  →
                </button>
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="grid h-6 w-6 place-items-center rounded text-white hover:bg-red-500/70"
                  aria-label="Eliminar imagen"
                >
                  <TrashIcon className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <p className="text-xs text-ink-400">
        La primera imagen será la portada del producto. Arrastra o usa las flechas
        para reordenar.
      </p>
    </div>
  );
}
