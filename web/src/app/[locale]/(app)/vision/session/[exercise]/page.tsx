'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useRouter } from '@/lib/i18n/navigation';
import { useTranslations } from 'next-intl';
import { Link } from '@/lib/i18n/navigation';
import { Button } from '@/components/ui/button';
import { useSaveVisionSession } from '@/features/vision/api/use-save-vision-session';
import {
  CameraPermissionState,
  SafetyDisclaimer,
} from '@/features/vision/components/camera-permission-state';
import { CameraStage } from '@/features/vision/components/camera-stage';
import { FeedbackBox } from '@/features/vision/components/feedback-box';
import { HoldTimer } from '@/features/vision/components/hold-timer';
import { PoseOverlay } from '@/features/vision/components/pose-overlay';
import { RepCounter } from '@/features/vision/components/rep-counter';
import { SessionControls } from '@/features/vision/components/session-controls';
import { VisionSummaryCard } from '@/features/vision/components/vision-summary-card';
import { createAnalyzer, getVisionExerciseConfig } from '@/features/vision/engine';
import {
  isSupportedVisionExercise,
  VISION_EXERCISE_LABELS,
} from '@/features/vision/engine/types';
import { useCamera } from '@/features/vision/hooks/use-camera';
import { usePoseLandmarker } from '@/features/vision/hooks/use-pose-landmarker';
import { useVoiceGuidance } from '@/features/vision/hooks/use-voice-guidance';
import {
  getSessionDurationSeconds,
  useVisionSessionStore,
} from '@/features/vision/stores/vision-session-store';

export default function VisionSessionPage() {
  const params = useParams<{ exercise: string; locale: string }>();
  const router = useRouter();
  const t = useTranslations('vision.session');
  const exerciseKey = params.exercise;
  const supported = isSupportedVisionExercise(exerciseKey);
  const config = supported ? getVisionExerciseConfig(exerciseKey) : null;

  const {
    setStatus,
    reps,
    holdSeconds,
    currentCue,
    muted,
    startedAt,
    lowConfidence,
    applyFrameResult,
    toggleMute,
    end,
    reset,
    selectExercise,
  } = useVisionSessionStore();

  const [sessionUiStatus, setSessionUiStatus] = useState<
    'ready' | 'active' | 'paused' | 'ended'
  >('ready');
  const [showSummary, setShowSummary] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const saveSession = useSaveVisionSession();

  const cameraEnabled =
    supported &&
    (sessionUiStatus === 'ready' ||
      sessionUiStatus === 'active' ||
      sessionUiStatus === 'paused');

  const { status: cameraStatus, videoRef, videoElement, startCamera, stopStream, switchCamera } =
    useCamera({ enabled: cameraEnabled });
  const pose = usePoseLandmarker(
    sessionUiStatus === 'active' && cameraStatus === 'granted',
    videoElement,
  );
  const { speak } = useVoiceGuidance(muted);

  const analyzer = useMemo(
    () => (config ? createAnalyzer(config) : null),
    [config],
  );

  useEffect(() => {
    if (supported) selectExercise(exerciseKey);
    return () => reset();
  }, [exerciseKey, reset, selectExercise, supported]);

  useEffect(() => {
    if (!analyzer || !pose.lastFrame || sessionUiStatus !== 'active') return;
    const result = analyzer.process(pose.lastFrame);
    applyFrameResult({
      phase: result.phase,
      reps: result.reps,
      holdSeconds: Math.round(result.holdSeconds),
      cue: result.cue,
      scoreDelta: result.scoreDelta,
      lowConfidence: result.lowConfidence,
    });
    if (result.cue) speak(result.cue.code, result.cue.severity);
  }, [analyzer, applyFrameResult, pose.lastFrame, sessionUiStatus, speak]);

  if (!supported || !config) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-text-secondary">{t('unsupportedExercise')}</p>
        <Button asChild>
          <Link href="/vision">{t('backToPicker')}</Link>
        </Button>
      </div>
    );
  }

  const durationSeconds = getSessionDurationSeconds(startedAt);
  const summary = analyzer?.summary() ?? {
    reps: 0,
    holdSeconds: 0,
    score: 100,
    topErrors: [],
    lowConfidence: false,
  };

  const handleStart = () => {
    setSessionUiStatus('active');
    setStatus('active');
  };

  const handleFinish = () => {
    setSessionUiStatus('ended');
    end();
    setShowSummary(true);
    stopStream();
  };

  const handleSave = async () => {
    setSaveError(false);
    try {
      await saveSession.mutateAsync({
        exerciseKey,
        trackingMode: config.mode,
        repCount: config.mode === 'reps' ? summary.reps : null,
        holdSeconds: config.mode === 'hold' ? summary.holdSeconds : null,
        score: summary.score,
        durationSeconds,
        aborted: false,
        lowConfidence: lowConfidence || summary.lowConfidence,
        topErrors: summary.topErrors,
      });
      router.push('/vision/history');
    } catch {
      setSaveError(true);
    }
  };

  if (showSummary) {
    return (
      <VisionSummaryCard
        exerciseKey={exerciseKey}
        summary={summary}
        durationSeconds={durationSeconds}
        lowConfidence={lowConfidence || summary.lowConfidence}
        onSave={handleSave}
        onRestart={() => {
          analyzer?.reset();
          reset();
          selectExercise(exerciseKey);
          setShowSummary(false);
          setSessionUiStatus('ready');
          void startCamera();
        }}
        isSaving={saveSession.isPending}
        saveError={saveError}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <SafetyDisclaimer />

      {(cameraStatus === 'denied' ||
        cameraStatus === 'unavailable' ||
        cameraStatus === 'ended') && (
        <CameraPermissionState status={cameraStatus} onRetry={() => void startCamera()} />
      )}

      {cameraStatus === 'granted' && (
        <CameraStage
          videoRef={videoRef}
          exerciseName={VISION_EXERCISE_LABELS[exerciseKey].en}
          elapsedLabel={`${durationSeconds}s`}
          overlay={
            <PoseOverlay
              landmarks={pose.lastFrame?.landmarks ?? null}
              confidence={pose.lastFrame ? 1 : 0}
            />
          }
          feedback={
            <div className="flex flex-col gap-3">
              <FeedbackBox
                cueCode={currentCue?.code ?? null}
                severity={currentCue?.severity}
              />
              {config.mode === 'hold' ? (
                <HoldTimer seconds={holdSeconds} />
              ) : (
                <RepCounter count={reps} />
              )}
            </div>
          }
          controls={
            <SessionControls
              status={sessionUiStatus}
              muted={muted}
              onStart={handleStart}
              onPause={() => setSessionUiStatus('paused')}
              onResume={() => setSessionUiStatus('active')}
              onMuteToggle={toggleMute}
              onFinish={handleFinish}
              onCancel={() => router.push('/vision')}
            />
          }
        />
      )}

      {cameraStatus === 'requesting' && (
        <CameraPermissionState status={cameraStatus} />
      )}

      {pose.error && (
        <p className="text-sm text-warning">{t('modelLoadHint')}</p>
      )}

      <Button variant="ghost" className="min-h-11 self-start" onClick={() => void switchCamera()}>
        {t('switchCamera')}
      </Button>
    </div>
  );
}
