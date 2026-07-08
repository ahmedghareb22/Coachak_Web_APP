import type { FormRule, Severity } from './types';

const SEVERITY_RANK: Record<Severity, number> = {
  major: 3,
  moderate: 2,
  minor: 1,
};

export function scoreDeltaForSeverity(severity: Severity): number {
  switch (severity) {
    case 'major':
      return 10;
    case 'moderate':
      return 5;
    case 'minor':
      return 2;
    default:
      return 0;
  }
}

export function prioritizeCue(
  rules: FormRule[],
  lastCueCode: string | null,
  frameTimestamp: number,
  lastCueTimestamp: number,
  minRepeatMs = 2000,
): { code: string; severity: Severity } | null {
  if (rules.length === 0) return null;

  const sorted = [...rules].sort(
    (a, b) => SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity],
  );
  const top = sorted[0];
  if (!top) return null;

  if (
    top.code === lastCueCode &&
    frameTimestamp - lastCueTimestamp < minRepeatMs
  ) {
    return null;
  }

  return { code: top.code, severity: top.severity };
}

export function sortTopErrors(
  tally: Record<string, { severity: Severity; occurrences: number }>,
  max = 5,
): { code: string; severity: Severity; occurrences: number }[] {
  return Object.entries(tally)
    .map(([code, value]) => ({ code, ...value }))
    .sort((a, b) => {
      const severityDiff =
        SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity];
      if (severityDiff !== 0) return severityDiff;
      return b.occurrences - a.occurrences;
    })
    .slice(0, max);
}
