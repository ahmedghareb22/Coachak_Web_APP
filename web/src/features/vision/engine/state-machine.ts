import type { FrameContext, Phase } from './types';

export function resolvePhase(
  phases: Phase[],
  ctx: FrameContext,
  currentPhase: string,
): string {
  const currentIndex = phases.findIndex((p) => p.name === currentPhase);
  const ordered =
    currentIndex >= 0 ? phases.slice(currentIndex + 1).concat(phases) : phases;

  for (const phase of ordered) {
    if (phase.name !== currentPhase && phase.enter(ctx)) {
      return phase.name;
    }
  }

  return currentPhase;
}

export function advanceRepCycle(
  repCycle: string[],
  cycleProgress: string[],
  newPhase: string,
  prevPhase: string,
): { progress: string[]; completed: boolean } {
  if (newPhase === prevPhase) {
    return { progress: cycleProgress, completed: false };
  }

  const nextProgress = [...cycleProgress, newPhase];
  if (nextProgress.length < repCycle.length) {
    return { progress: nextProgress, completed: false };
  }

  const tail = nextProgress.slice(-repCycle.length);
  const completed = tail.every((phase, index) => phase === repCycle[index]);
  return { progress: completed ? [] : tail, completed };
}
