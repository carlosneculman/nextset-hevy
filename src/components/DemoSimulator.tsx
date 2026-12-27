'use client';

import { useState } from 'react';
import {
  calculateProgression,
  mergePinnedNote,
  removePinnedNote,
  type ProgressionRule,
  type SessionRecord,
} from '@/lib/progression/engine';

type ScenarioKey = 'increase' | 'reps' | 'deload';

const SCENARIOS: Record<
  ScenarioKey,
  {
    label: string;
    exercise: string;
    history: SessionRecord[];
  }
> = {
  increase: {
    label: 'Subir carga',
    exercise: 'Bench Press (Barbell)',
    history: [{ date: '2026-12-22', load: 60, reps: [12, 12, 12] }],
  },
  reps: {
    label: 'Sumar reps',
    exercise: 'Squat (Barbell)',
    history: [{ date: '2026-12-22', load: 100, reps: [9, 9, 8] }],
  },
  deload: {
    label: 'Descarga (Meseta)',
    exercise: 'Overhead Press (Dumbbell)',
    history: [
      { date: '2026-12-01', load: 30, reps: [8, 8, 7] },
      { date: '2026-12-12', load: 30, reps: [8, 7, 7] },
      { date: '2026-12-22', load: 30, reps: [8, 7, 7] },
    ],
  },
};

const DEFAULT_RULE: ProgressionRule = {
  repMin: 8,
  repMax: 12,
  increment: 2.5,
  unit: 'kg',
  plateauThreshold: 3,
  deloadPercent: 0.1,
};

export function DemoSimulator() {
  const [scenario, setScenario] = useState<ScenarioKey>('increase');
  const [pinnedNote, setPinnedNote] = useState(
    'Retract scapula\nPause 1s on chest'
  );
  const [isPinned, setIsPinned] = useState(false);

  const current = SCENARIOS[scenario];
  const result = calculateProgression(current.history, DEFAULT_RULE);

  const handlePin = () => {
    setPinnedNote((prev) => mergePinnedNote(prev, result.noteLine));
    setIsPinned(true);
  };

  const handleUnpin = () => {
    setPinnedNote((prev) => removePinnedNote(prev));
    setIsPinned(false);
  };

  const statusBadge = {
    READY_TO_INCREASE: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    ADD_REPS: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
    DELOAD: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    NO_DATA: 'bg-zinc-800 text-zinc-400 border-zinc-700',
  }[result.status];

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Interactive Demo — Engine Live
          </p>
          <h2 className="text-lg font-semibold text-zinc-100">
            {current.exercise}
          </h2>
        </div>

        <div className="flex gap-2">
          {(Object.keys(SCENARIOS) as ScenarioKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setScenario(key);
                setIsPinned(false);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                scenario === key
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
              }`}
            >
              {SCENARIOS[key].label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {/* Panel izquierdo: Resultado del Motor */}
        <div className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400">Última sesión</span>
            <span className="font-mono text-xs text-zinc-300">
              {current.history[current.history.length - 1].load} kg × [
              {current.history[current.history.length - 1].reps.join(', ')}]
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400">Estado calculado</span>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusBadge}`}
            >
              {result.status}
            </span>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-3">
            <p className="text-xs text-zinc-400">Próxima meta sugerida</p>
            <p className="mt-1 font-mono text-sm font-semibold text-zinc-100">
              {result.targetSets}×{result.targetReps} @ {result.targetLoad}{' '}
              {DEFAULT_RULE.unit}
            </p>
            <p className="mt-1 text-xs text-zinc-400">{result.reason}</p>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handlePin}
              className="flex-1 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-emerald-400"
            >
              {isPinned ? 'Actualizar nota [NextSet]' : 'Fijar en Hevy (Simular)'}
            </button>
            <button
              type="button"
              onClick={handleUnpin}
              className="rounded-lg border border-zinc-700 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:bg-zinc-800"
            >
              Limpiar
            </button>
          </div>
        </div>

        {/* Panel derecho: Simulador de Pinned Notes de Hevy */}
        <div className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">
              Hevy — Pinned Exercise Note
            </span>
            <span className="font-mono text-[11px] text-zinc-500">
              idempotent [NextSet]
            </span>
          </div>

          <textarea
            value={pinnedNote}
            onChange={(e) => setPinnedNote(e.target.value)}
            rows={5}
            className="w-full flex-1 resize-none rounded-lg border border-zinc-800 bg-zinc-900 p-3 font-mono text-xs leading-relaxed text-zinc-200 focus:border-emerald-500/50 focus:outline-none"
          />

          <p className="mt-2 text-[11px] text-zinc-500">
            Edita tus notas personales arriba y haz clic en &ldquo;Fijar en Hevy&rdquo;:
            NextSet solo inserta o reemplaza su propia línea sin borrar lo tuyo.
          </p>
        </div>
      </div>
    </div>
  );
}