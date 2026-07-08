'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { TemplateItemInput } from '../api/types';

type TemplateFormItem = TemplateItemInput & { key: string };

type TemplateFormProps = {
  initialName?: string;
  initialItems?: TemplateItemInput[];
  onSubmit: (data: { name: string; items: TemplateItemInput[] }) => void;
  isSubmitting?: boolean;
  submitLabel: string;
};

function toFormItems(items?: TemplateItemInput[]): TemplateFormItem[] {
  if (!items?.length) {
    return [
      {
        key: crypto.randomUUID(),
        exerciseId: '',
        sortOrder: 0,
      },
    ];
  }
  return items.map((item) => ({
    ...item,
    key: crypto.randomUUID(),
  }));
}

export function TemplateForm({
  initialName = '',
  initialItems,
  onSubmit,
  isSubmitting,
  submitLabel,
}: TemplateFormProps) {
  const t = useTranslations('workouts.templates.form');
  const [name, setName] = useState(initialName);
  const [items, setItems] = useState<TemplateFormItem[]>(() =>
    toFormItems(initialItems),
  );

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        key: crypto.randomUUID(),
        exerciseId: '',
        sortOrder: prev.length,
      },
    ]);
  };

  const removeItem = (key: string) => {
    setItems((prev) =>
      prev
        .filter((item) => item.key !== key)
        .map((item, index) => ({ ...item, sortOrder: index })),
    );
  };

  const updateItem = (
    key: string,
    field: keyof TemplateItemInput,
    value: string,
  ) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        if (field === 'exerciseId') return { ...item, exerciseId: value };
        const num = value === '' ? undefined : Number(value);
        return { ...item, [field]: num };
      }),
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validItems = items
      .filter((item) => item.exerciseId.trim())
      .map(({ exerciseId, sortOrder, defaultSets, defaultReps, defaultWeight }) => ({
        exerciseId,
        sortOrder,
        defaultSets,
        defaultReps,
        defaultWeight,
      }));
    if (!name.trim() || validItems.length === 0) return;
    onSubmit({ name: name.trim(), items: validItems });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Field
        label={t('name')}
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-text">{t('exercises')}</h2>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            leftIcon={<Plus className="size-4" aria-hidden />}
            onClick={addItem}
          >
            {t('addExercise')}
          </Button>
        </div>

        {items.map((item, index) => (
          <Card key={item.key}>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="text-sm">
                {t('exerciseNumber', { number: index + 1 })}
              </CardTitle>
              {items.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t('removeExercise')}
                  onClick={() => removeItem(item.key)}
                >
                  <Trash2 className="size-4" aria-hidden />
                </Button>
              )}
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              <Field
                label={t('exerciseId')}
                value={item.exerciseId}
                onChange={(e) =>
                  updateItem(item.key, 'exerciseId', e.target.value)
                }
                placeholder={t('exerciseIdPlaceholder')}
                required
                className="sm:col-span-2"
              />
              <Field
                label={t('defaultSets')}
                type="number"
                min={1}
                value={item.defaultSets ?? ''}
                onChange={(e) =>
                  updateItem(item.key, 'defaultSets', e.target.value)
                }
              />
              <Field
                label={t('defaultReps')}
                type="number"
                min={1}
                value={item.defaultReps ?? ''}
                onChange={(e) =>
                  updateItem(item.key, 'defaultReps', e.target.value)
                }
              />
              <Field
                label={t('defaultWeight')}
                type="number"
                min={0}
                step="0.5"
                value={item.defaultWeight ?? ''}
                onChange={(e) =>
                  updateItem(item.key, 'defaultWeight', e.target.value)
                }
                className="sm:col-span-2"
              />
            </CardContent>
          </Card>
        ))}
      </div>

      <Button type="submit" loading={isSubmitting}>
        {submitLabel}
      </Button>
    </form>
  );
}
