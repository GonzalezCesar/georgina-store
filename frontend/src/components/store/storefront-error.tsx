'use client';

import { Button } from '@/components/ui/primitives';
import { EmptyState } from '@/components/ui/primitives';
import { SparkleIcon } from '@/components/ui/icons';

export function StorefrontError() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <EmptyState
        title="Estamos preparando la colección"
        description="No pudimos conectar con la tienda en este momento. Revisa que el servidor esté en línea e intenta de nuevo."
        icon={<SparkleIcon className="h-9 w-9" />}
        action={
          <Button variant="secondary" onClick={() => window.location.reload()}>
            Reintentar
          </Button>
        }
      />
    </section>
  );
}
