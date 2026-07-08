import { angleAtJoint } from './angles';
import { minVisibility } from './landmarks';
import {
  prioritizeCue,
  scoreDeltaForSeverity,
  sortTopErrors,
} from './feedback';
import { advanceRepCycle, resolvePhase } from './state-machine';
import type {
  Analyzer,
  FrameContext,
  PoseFrame,
  VisionExerciseConfig,
} from './types';

function buildContext(
  frame: PoseFrame,
  prevPhase: string,
): FrameContext {
  return {
    frame,
    prevPhase,
    angle: (a, b, c) => angleAtJoint(frame, a, b, c),
    distance: (a, b) => {
      const p1 = frame.landmarks[a];
      const p2 = frame.landmarks[b];
      if (!p1 || !p2) return 0;
      return Math.hypot(p1.x - p2.x, p1.y - p2.y);
    },
  };
}

export function createAnalyzer(config: VisionExerciseConfig): Analyzer {
  let phase = config.phases[0]?.name ?? 'idle';
  let reps = 0;
  let holdSeconds = 0;
  let score = 100;
  let cycleProgress: string[] =
    config.mode === 'reps' && config.repCycle[0]
      ? [config.repCycle[0]]
      : [];
  let errorTally: Record<
    string,
    { severity: 'minor' | 'moderate' | 'major'; occurrences: number }
  > = {};
  let lastCueCode: string | null = null;
  let lastCueTimestamp = 0;
  let sawLowConfidence = false;
  let lastTimestamp = 0;
  let hadViolationThisRep = false;

  const reset = () => {
    phase = config.phases[0]?.name ?? 'idle';
    reps = 0;
    holdSeconds = 0;
    score = 100;
    cycleProgress =
      config.mode === 'reps' && config.repCycle[0]
        ? [config.repCycle[0]]
        : [];
    errorTally = {};
    lastCueCode = null;
    lastCueTimestamp = 0;
    sawLowConfidence = false;
    lastTimestamp = 0;
    hadViolationThisRep = false;
  };

  const process = (frame: PoseFrame) => {
    const confidence = minVisibility(frame, config.requiredLandmarks);
    const lowConfidence = confidence < config.minVisibility;

    if (lowConfidence) {
      sawLowConfidence = true;
      return {
        phase,
        repCommitted: false,
        reps,
        holdSeconds,
        confidence,
        lowConfidence: true,
        cue: { code: 'out_of_frame', severity: 'moderate' as const },
        scoreDelta: 0,
      };
    }

    const ctx = buildContext(frame, phase);
    const nextPhase = resolvePhase(config.phases, ctx, phase);
    let repCommitted = false;

    if (config.mode === 'reps') {
      const { progress, completed } = advanceRepCycle(
        config.repCycle,
        cycleProgress,
        nextPhase,
        phase,
      );
      cycleProgress = progress;
      if (completed) {
        reps += 1;
        repCommitted = true;
      }
      phase = nextPhase;
    } else if (config.holdPhase && nextPhase === config.holdPhase) {
      const deltaMs =
        lastTimestamp > 0 ? frame.timestamp - lastTimestamp : 33;
      holdSeconds += deltaMs / 1000;
      phase = nextPhase;
    } else {
      phase = nextPhase;
    }

    lastTimestamp = frame.timestamp;

    const violatedRules = config.rules.filter((rule) => rule.evaluate(ctx));
    if (violatedRules.length > 0) hadViolationThisRep = true;

    let cue = prioritizeCue(
      violatedRules,
      lastCueCode,
      frame.timestamp,
      lastCueTimestamp,
    );

    if (!cue && repCommitted && !hadViolationThisRep) {
      cue = { code: 'great_form', severity: 'minor' };
    }
    if (repCommitted) hadViolationThisRep = false;

    let scoreDelta = 0;
    if (cue) {
      lastCueCode = cue.code;
      lastCueTimestamp = frame.timestamp;
      if (cue.code !== 'great_form') {
        scoreDelta = scoreDeltaForSeverity(cue.severity);
        score = Math.max(0, score - scoreDelta);
        const existing = errorTally[cue.code];
        errorTally[cue.code] = {
          severity: cue.severity,
          occurrences: (existing?.occurrences ?? 0) + 1,
        };
      }
    }

    return {
      phase,
      repCommitted,
      reps,
      holdSeconds,
      confidence,
      lowConfidence: false,
      cue,
      scoreDelta,
    };
  };

  const summary = () => ({
    reps,
    holdSeconds: Math.round(holdSeconds),
    score: Math.round(score),
    topErrors: sortTopErrors(errorTally),
    lowConfidence: sawLowConfidence,
  });

  return { process, summary, reset };
}
