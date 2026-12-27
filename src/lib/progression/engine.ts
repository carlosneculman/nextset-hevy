export type WeightUnit = 'kg' | 'lb';

export type ProgressionStatus = 'READY_TO_INCREASE' | 'ADD_REPS' | 'DELOAD' | 'NO_DATA';

export interface SessionRecord {
  date: string;
  load: number;
  reps: number[];
}

export interface ProgressionRule {
  repMin: number;
  repMax: number;
  increment: number;
  unit: WeightUnit;
  plateauThreshold: number; // ej. 3 sesiones estancadas
  deloadPercent?: number;   // por defecto 10% (0.10)
}

export interface ProgressionResult {
  status: ProgressionStatus;
  currentLoad: number;
  targetLoad: number;
  targetSets: number;
  targetReps: number;
  deltaLoad: number;
  noteLine: string;
  reason: string;
}

const NEXTSET_PREFIX = '[NextSet]';

function roundToHalf(value: number): number {
  return Math.round(value * 2) / 2;
}

/**
 * Calcula la próxima meta usando Progresión Doble.
 * Espera `history` ordenado cronológicamente (la última sesión al final).
 */
export function calculateProgression(
  history: SessionRecord[],
  rule: ProgressionRule
): ProgressionResult {
  if (!history.length) {
    return {
      status: 'NO_DATA',
      currentLoad: 0,
      targetLoad: 0,
      targetSets: 3,
      targetReps: rule.repMin,
      deltaLoad: 0,
      noteLine: `${NEXTSET_PREFIX} Target: 3x${rule.repMin} (Log first session)`,
      reason: 'No previous working sets found.',
    };
  }

  const latest = history[history.length - 1];
  const setsCount = latest.reps.length || 3;
  const currentLoad = latest.load;
  const deloadPct = rule.deloadPercent ?? 0.1;

  // 1. ¿Cumplió el techo de repeticiones en todas las series? -> Subir peso
  const hitMaxOnAllSets = latest.reps.every((r) => r >= rule.repMax);
  if (hitMaxOnAllSets) {
    const targetLoad = roundToHalf(currentLoad + rule.increment);
    const deltaLoad = roundToHalf(targetLoad - currentLoad);
    return {
      status: 'READY_TO_INCREASE',
      currentLoad,
      targetLoad,
      targetSets: setsCount,
      targetReps: rule.repMin,
      deltaLoad,
      noteLine: `${NEXTSET_PREFIX} Target: ${setsCount}x${rule.repMin} @ ${targetLoad} ${rule.unit} (+${deltaLoad} ${rule.unit})`,
      reason: `Completed ${rule.repMax} reps across all ${setsCount} sets. Ready to increase load.`,
    };
  }

  // 2. ¿Estancamiento en las últimas N sesiones? -> Descarga (Deload)
  if (history.length >= rule.plateauThreshold) {
    const recent = history.slice(-rule.plateauThreshold);
    const sameLoad = recent.every((s) => s.load === currentLoad);
    const volumes = recent.map((s) => s.reps.reduce((acc, r) => acc + r, 0));
    const noProgress = volumes.every((v, i) => i === 0 || v <= volumes[i - 1]);

    if (sameLoad && noProgress) {
      const targetLoad = Math.max(0, roundToHalf(currentLoad * (1 - deloadPct)));
      const deltaLoad = roundToHalf(targetLoad - currentLoad);
      return {
        status: 'DELOAD',
        currentLoad,
        targetLoad,
        targetSets: setsCount,
        targetReps: rule.repMin,
        deltaLoad,
        noteLine: `${NEXTSET_PREFIX} Deload: ${setsCount}x${rule.repMin} @ ${targetLoad} ${rule.unit} (${deltaLoad} ${rule.unit})`,
        reason: `Stagnant for ${rule.plateauThreshold} sessions at ${currentLoad} ${rule.unit}. Suggesting ${Math.round(deloadPct * 100)}% deload.`,
      };
    }
  }

  // 3. Caso base -> Mantener peso y buscar sumar repeticiones
  const minRepDone = Math.min(...latest.reps);
  const nextRepTarget = Math.min(rule.repMax, minRepDone + 1);

  return {
    status: 'ADD_REPS',
    currentLoad,
    targetLoad: currentLoad,
    targetSets: setsCount,
    targetReps: nextRepTarget,
    deltaLoad: 0,
    noteLine: `${NEXTSET_PREFIX} Target: ${setsCount}x${nextRepTarget} @ ${currentLoad} ${rule.unit} (Build reps)`,
    reason: `Keep ${currentLoad} ${rule.unit} and aim for ${nextRepTarget} reps per set.`,
  };
}

/**
 * Inserta o reemplaza únicamente la línea `[NextSet]` en `pinned_notes`,
 * preservando intactas las notas personales del usuario.
 */
export function mergePinnedNote(existingNote: string | null | undefined, nextSetLine: string): string {
  const lines = (existingNote ?? '')
    .split('\n')
    .filter((line) => !line.trim().startsWith(NEXTSET_PREFIX));

  return [nextSetLine, ...lines].join('\n').trim();
}

/**
 * Elimina únicamente la línea `[NextSet]` de `pinned_notes`.
 */
export function removePinnedNote(existingNote: string | null | undefined): string {
  return (existingNote ?? '')
    .split('\n')
    .filter((line) => !line.trim().startsWith(NEXTSET_PREFIX))
    .join('\n')
    .trim();
}