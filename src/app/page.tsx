import Link from 'next/link';
import { DemoSimulator } from '@/components/DemoSimulator';

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Navbar */}
      <header className="border-b border-zinc-900">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="font-semibold tracking-tight text-zinc-100">
              NextSet <span className="text-zinc-500">for Hevy</span>
            </span>
          </div>

          <Link
            href="/api/auth/hevy"
            className="rounded-lg bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-300"
          >
            Connect with Hevy
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-6 py-14">
        {/* Hero */}
        <section className="max-w-2xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-xs text-zinc-400">
            <span>Double Progression</span>
            <span>•</span>
            <span>Idempotent Pinned Notes</span>
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl">
            Sobrecarga progresiva automática directo en tus notas de Hevy.
          </h1>

          <p className="text-base leading-relaxed text-zinc-400">
            NextSet analiza tu historial de series, calcula cuándo subir peso, sumar
            repeticiones o aplicar una descarga, y fija la meta exacta con el prefijo{' '}
            <code className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-xs text-emerald-400">
              [NextSet]
            </code>{' '}
            sin tocar tus notas personales.
          </p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/api/auth/hevy"
              className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
            >
              Conectar cuenta de Hevy
            </Link>
            <a
              href="#demo"
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-5 py-3 text-sm font-medium text-zinc-200 transition hover:bg-zinc-800"
            >
              Probar simulador
            </a>
          </div>
        </section>

        {/* Interactive Demo */}
        <section id="demo" className="mt-14">
          <DemoSimulator />
        </section>

        {/* Footer */}
        <footer className="mt-16 border-t border-zinc-900 pt-6 text-xs text-zinc-500">
          NextSet for Hevy — Proyecto independiente bajo licencia MIT. No afiliado oficialmente a Hevy.
        </footer>
      </main>
    </div>
  );
}