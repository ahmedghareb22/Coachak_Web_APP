'use client';

import { Trophy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { WorkoutSummary } from '../api/types';

type SessionSummaryProps = {
  summary: WorkoutSummary;
};

export function SessionSummary({ summary }: SessionSummaryProps) {
  const t = useTranslations('workouts.session.summary');

  const stats = [
    { label: t('duration'), value: t('durationValue', { minutes: summary.durationMinutes }) },
    { label: t('exercises'), value: summary.exerciseCount },
    { label: t('sets'), value: summary.setCount },
    { label: t('volume'), value: t('volumeValue', { kg: summary.totalVolume }) },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="size-5 text-accent" aria-hidden />
          {t('title')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid grid-cols-2 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col gap-1">
              <dt className="text-sm text-text-secondary">{stat.label}</dt>
              <dd className="font-numeric text-xl font-semibold text-text">
                {stat.value}
              </dd>
            </div>
          ))}
          {summary.personalRecordsAchieved !== undefined &&
            summary.personalRecordsAchieved > 0 && (
              <div className="col-span-2 rounded-md bg-accent/10 px-4 py-3 text-sm text-accent">
                {t('prsAchieved', { count: summary.personalRecordsAchieved })}
              </div>
            )}
        </dl>
      </CardContent>
    </Card>
  );
}
