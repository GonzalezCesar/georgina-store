'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Logo, FloralCorner, FloralDivider } from '@/components/brand';
import { useAuth } from '@/components/providers/auth-provider';
import { Button, Field, Input, Spinner } from '@/components/ui/primitives';
import { ArrowRightIcon, SparkleIcon } from '@/components/ui/icons';
import { ApiError } from '@/lib/api';

export default function AdminLoginPage() {
  const { login, isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && isAuthenticated) router.replace('/admin');
  }, [loading, isAuthenticated, router]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await login(email, password);
      router.replace('/admin');
    } catch (loginError) {
      setError(
        loginError instanceof ApiError
          ? loginError.message
          : 'No pudimos iniciar sesión. Intenta de nuevo.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-brand-50">
        <Spinner className="h-7 w-7 text-brand-600" />
      </div>
    );
  }

  return (
    <div className="grid min-h-screen bg-brand-50 lg:grid-cols-[1.05fr_1fr]">
      <section className="relative hidden overflow-hidden bg-brand-600 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="floral-bg absolute inset-0 opacity-30" aria-hidden />
        <FloralCorner className="-left-16 -top-16 h-80 w-80 rotate-12 text-white/20" />
        <FloralCorner className="-bottom-16 -right-16 h-80 w-80 -rotate-12 text-white/20" />

        <div className="relative">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-white/15">
            <SparkleIcon className="h-7 w-7" />
          </span>
          <h1 className="mt-8 max-w-md font-display text-5xl leading-[1.08]">
            El corazón de Georgina Atelier
          </h1>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-white/75">
            Gestiona productos, pedidos y métricas desde un espacio pensado para
            hacer crecer tu boutique con calma y estilo.
          </p>
        </div>

        <div className="relative">
          <FloralDivider className="justify-start text-white/40" />
          <p className="mt-4 text-xs text-white/60">
            Panel privado · Solo para la administradora de la tienda
          </p>
        </div>
      </section>

      <section className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Logo />
            <Link href="/" className="text-xs text-ink-500 underline">
              Volver a la tienda
            </Link>
          </div>

          <div className="rounded-[2rem] border border-brand-100 bg-white/80 p-6 shadow-soft sm:p-8">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-brand-500">
              Bienvenida de nuevo
            </p>
            <h2 className="mt-2 font-display text-3xl text-ink-900">Iniciar sesión</h2>
            <p className="mt-2 text-sm text-ink-500">
              Ingresa con las credenciales de administración configuradas en el seed.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <Field label="Correo electrónico">
                <Input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="admin@georginaatelier.com"
                  required
                />
              </Field>

              <Field label="Contraseña">
                <Input
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  required
                />
              </Field>

              {error ? (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
              ) : null}

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? 'Entrando...' : 'Entrar al panel'}
                {!submitting ? <ArrowRightIcon className="h-4 w-4" /> : null}
              </Button>
            </form>

            <div className="mt-6 flex items-center justify-between text-xs text-ink-400">
              <Link href="/" className="transition hover:text-brand-700">
                ← Volver a la tienda
              </Link>
              <span>Georgina Atelier</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
