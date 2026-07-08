'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { AnalyzerSummary } from '../engine/types';
import type { VisionExerciseKey } from '../engine/types';

type VisionSummaryCardProps = {
  exerciseKey: VisionExerciseKey;
  summary: AnalyzerSummary;
  durationSeconds: number;
  lowConfidence?: boolean;
  aborted?: boolean;
  onSave?: () => void;
  onRestart?: () => void;
  isSaving?: boolean;
  saveError?: boolean;
};

export function VisionSummaryCard({
  exerciseKey,
  summary,
  durationSeconds,
  lowConfidence,
  aborted,
  onSave,
  onRestart,
  isSaving,
  saveError,
}: VisionSummaryCardProps) {
  const t = useTranslations('vision.summary');

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('title')}</CardTitle>
        <CardDescription>{t(`exercises.${exerciseKey}`)}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-text-secondary">{t('duration')}</dt>
            <dd className="font-medium tabular-nums">{durationSeconds}s</dd>
          </div>
          <div>
            <dt className="text-text-secondary">{t('score')}</dt>
            <dd className="font-medium tabular-nums">{summary.score}</dd>
          </div>
          {summary.reps > 0 && (
            <div>
              <dt className="text-text-secondary">{t('reps')}</dt>
              <dd className="font-medium tabular-nums">{summary.reps}</dd>
            </div>
          )}
          {summary.holdSeconds > 0 && (
            <div>
              <dt className="text-text-secondary">{t('hold')}</dt>
              <dd className="font-medium tabular-nums">{summary.holdSeconds}s</dd>
            </div>
          )}
        </dl>

        {summary.topErrors.length > 0 && (
          <div>
            <h3 className="mb-2 text-sm font-medium">{t('topErrors')}</h3>
            <ul className="flex flex-col gap-1 text-sm text-text-secondary">
              {summary.topErrors.map((error) => (
                <li key={error.code}>
                  {t(`cues.${error.code}`, { defaultValue: error.code })} ({error.occurrences})
                </li>
              ))}
            </ul>
          </div>
        )}

        {(lowConfidence || aborted) && (
          <p className="text-sm text-warning">{t('incompleteWarning')}</p>
        )}

        {saveError && <p className="text-sm text-danger">{t('saveError')}</p>}

        <div className="flex flex-wrap gap-3">
          {onSave && (
            <Button className="min-h-11" loading={isSaving} onClick={onSave}>
              {t('save')}
            </Button>
          )}
          {onRestart && (
            <Button className="min-h-11" variant="secondary" onClick={onRestart}>
              {t('restart')}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
