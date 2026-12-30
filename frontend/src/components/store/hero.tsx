import Link from 'next/link';
import { FloralCorner, FlowerMark } from '@/components/brand';
import { ArrowRightIcon, SparkleIcon } from '@/components/ui/icons';

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="floral-bg-soft absolute inset-0 opacity-80" aria-hidden />
      <FloralCorner className="-left-10 -top-10 h-64 w-64 rotate-12 opacity-70 sm:h-80 sm:w-80" />
      <FloralCorner className="-right-12 top-16 h-56 w-56 -rotate-12 opacity-60 sm:h-72 sm:w-72" />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center px-4 pb-14 pt-14 text-center sm:px-6 sm:pt-20 lg:px-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-card/70 px-4 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-brand-700 shadow-sm">
          <SparkleIcon className="h-3.5 w-3.5" />
          Nueva colección
        </span>

        <h1 className="mt-6 max-w-3xl font-display text-4xl leading-[1.08] text-ink-900 text-balance sm:text-6xl">
          Vestidos que cuentan
          <span className="relative mx-2 inline-block text-brand-600">
            tu historia
            <FlowerMark className="absolute -right-8 -top-5 h-6 w-6 rotate-12 text-brand-300" />
          </span>
        </h1>

        <p className="mt-5 max-w-xl text-sm leading-relaxed text-ink-500 sm:text-base">
          Piezas femeninas, románticas y elegantes para cada ocasión. Descubre
          vestidos y accesorios seleccionados para hacerte sentir especial.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <a
            href="#catalogo"
            className="inline-flex h-12 items-center gap-2 rounded-full bg-brand-600 px-7 text-sm font-semibold text-on-primary shadow-soft transition hover:bg-brand-700"
          >
            Ver la colección
            <ArrowRightIcon className="h-4 w-4" />
          </a>
          <Link
            href="/metodos-de-pago"
            className="inline-flex h-12 items-center rounded-full border border-brand-300 bg-card/70 px-7 text-sm font-medium text-brand-700 transition hover:border-brand-500 hover:bg-brand-50"
          >
            Métodos de pago
          </Link>
        </div>

        <div className="mt-10 grid w-full max-w-2xl grid-cols-3 divide-x divide-brand-200/80 rounded-2xl border border-brand-100 bg-card/55 py-4 text-center backdrop-blur-sm">
          <div>
            <p className="font-display text-2xl text-brand-700">Hecho a mano</p>
            <p className="mt-1 text-[11px] uppercase tracking-wide text-ink-400">con dedicación</p>
          </div>
          <div>
            <p className="font-display text-2xl text-brand-700">Atención</p>
            <p className="mt-1 text-[11px] uppercase tracking-wide text-ink-400">personalizada</p>
          </div>
          <div>
            <p className="font-display text-2xl text-brand-700">Envíos</p>
            <p className="mt-1 text-[11px] uppercase tracking-wide text-ink-400">a todo el país</p>
          </div>
        </div>
      </div>
    </section>
  );
}
