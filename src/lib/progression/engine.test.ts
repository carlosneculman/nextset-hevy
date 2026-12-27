import { describe, it, expect } from 'vitest';
import {
  calculateProgression,
  mergePinnedNote,
  removePinnedNote,
  type ProgressionRule,
} from './engine';

const baseRule: ProgressionRule = {
  repMin: 8,
  repMax: 12,
  increment: 2.5,
  unit: 'kg',
  plateauThreshold: 3,
  deloadPercent: 0.1,
};

describe('Double Progression Engine', () => {
  it('increases load when all sets hit repMax', () => {
    const result = calculateProgression(
      [{ date: '2026-12-22', load: 60, reps: [12, 12, 12] }],
      baseRule
    );

    expect(result.status).toBe('READY_TO_INCREASE');
    expect(result.targetLoad).toBe(62.5);
    expect(result.targetReps).toBe(8);
    expect(result.noteLine).toBe('[NextSet] Target: 3x8 @ 62.5 kg (+2.5 kg)');
  });

  it('keeps load and increases target reps when inside range', () => {
    const result = calculateProgression(
      [{ date: '2026-12-22', load: 100, reps: [9, 9, 8] }],
      baseRule
    );

    expect(result.status).toBe('ADD_REPS');
    expect(result.targetLoad).toBe(100);
    expect(result.targetReps).toBe(9);
  });

  it('triggers deload after 3 stagnant sessions at the same load', () => {
    const result = calculateProgression(
      [
        { date: '2026-12-01', load: 30, reps: [8, 8, 7] },
        { date: '2026-12-12', load: 30, reps: [8, 7, 7] },
        { date: '2026-12-22', load: 30, reps: [8, 7, 7] },
      ],
      baseRule
    );

    expect(result.status).toBe('DELOAD');
    expect(result.targetLoad).toBe(27);
    expect(result.deltaLoad).toBe(-3);
  });

  it('handles empty history gracefully', () => {
    const result = calculateProgression([], baseRule);
    expect(result.status).toBe('NO_DATA');
  });
});

describe('Idempotent Pinned Notes Management', () => {
  it('inserts [NextSet] line without deleting user personal notes', () => {
    const existing = 'Retract scapula\nTouch chest lightly';
    const merged = mergePinnedNote(existing, '[NextSet] Target: 3x8 @ 62.5 kg (+2.5 kg)');

    expect(merged).toBe(
      '[NextSet] Target: 3x8 @ 62.5 kg (+2.5 kg)\nRetract scapula\nTouch chest lightly'
    );
  });

  it('replaces existing [NextSet] line cleanly on update', () => {
    const existing = '[NextSet] Target: 3x12 @ 60 kg (Build reps)\nRetract scapula';
    const merged = mergePinnedNote(existing, '[NextSet] Target: 3x8 @ 62.5 kg (+2.5 kg)');

    expect(merged).toBe('[NextSet] Target: 3x8 @ 62.5 kg (+2.5 kg)\nRetract scapula');
  });

  it('removes only [NextSet] line on unpin', () => {
    const existing = '[NextSet] Target: 3x8 @ 62.5 kg (+2.5 kg)\nRetract scapula';
    expect(removePinnedNote(existing)).toBe('Retract scapula');
  });
});