# Contract: Output Schemas (structured JSON)

**Feature**: `002-ai-intelligence-platform`

Zod schemas are the **single source of truth** for every structured AI output (research D4):
they type the TypeScript return value, are converted to JSON Schema to constrain the model
(`responseSchema`), and re-validate the response before it leaves the platform (FR-010/FR-012 /
SC-002). No response is returned to a caller unless it validates against its schema.

Owner: `api/src/ai/schemas/`. Field **keys** are stable English identifiers; text **values** are
localized per the user's `languagePreference` (Arabic default; research D10).

---

## Shared

```ts
import { z } from 'zod';

export const RecommendationType = z.enum([
  'workout', 'nutrition', 'recovery', 'hydration', 'sleep',
]);

export const LanguagePreference = z.enum(['ar', 'en']);
```

---

## Context Object (US1)

```ts
export const KnownEmpty = <T extends z.ZodTypeAny>(item: T) =>
  z.object({ recent: z.array(item), known: z.boolean() });

export const MemoryItemSchema = z.object({
  id: z.string().uuid(),
  summary: z.string(),
  relevanceScore: z.number().min(0).max(1),
  createdAt: z.string().datetime(),
});

export const ContextObjectSchema = z.object({
  userId: z.string().uuid(),
  languagePreference: LanguagePreference.default('ar'),
  profile: z.object({
    fullName: z.string().nullable(),
    age: z.number().int().nullable(),
    gender: z.string().nullable(),
    heightCm: z.number().int().nullable(),
    weightKg: z.number().nullable(),
    goal: z.string().nullable(),
    activityLevel: z.string().nullable(),
  }),
  goals: z.object({ primaryGoal: z.string().nullable() }),
  workoutHistory: KnownEmpty(z.object({
    workoutName: z.string(), durationMinutes: z.number().int().nullable(),
    caloriesBurned: z.number().int().nullable(), createdAt: z.string().datetime(),
  })),
  nutritionHistory: KnownEmpty(z.object({
    foodName: z.string(), calories: z.number(), protein: z.number(),
    carbs: z.number(), fat: z.number(), mealType: z.string(), createdAt: z.string().datetime(),
  })),
  recovery: z.object({ latestScore: z.number().nullable(), trend: z.string().nullable(), known: z.boolean() }),
  streak: z.object({ currentDays: z.number().int(), known: z.boolean() }),
  progress: z.object({ metrics: z.record(z.number()), known: z.boolean() }),
  formScores: z.object({
    recent: z.array(z.object({ exerciseType: z.string(), score: z.number(), repCount: z.number().int() })),
    recurringErrors: z.array(z.string()),
    known: z.boolean(),
  }),
  preferences: z.object({ known: z.boolean() }).catchall(z.unknown()),
  memory: z.array(MemoryItemSchema),
  assembledAt: z.string().datetime(),
});
export type ContextObject = z.infer<typeof ContextObjectSchema>;
```

**Rule**: every category is always present. Cold-start → `known: false` with empty arrays
(FR-002 / SC-008). Never omit a category, never throw for missing data.

---

## Recommendation (US4)

```ts
export const RecommendationSchema = z.object({
  type: RecommendationType,
  recommendation: z.string().min(1),   // the guidance (localized)
  reason: z.string().min(1),           // why — MUST reference the user's context (FR-019)
  suggestedAction: z.string().min(1),  // concrete next step
  confidence: z.number().min(0).max(1).optional(),
});
export type Recommendation = z.infer<typeof RecommendationSchema>;
```

**Rules**: `reason` MUST reference concrete context (history/goals), not generic advice
(FR-018/FR-019 / SC-005). All five `type` values are supported (FR-017).

---

## Daily Plan (US5)

```ts
export const MealSchema = z.object({
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  description: z.string(),
  calories: z.number().nonnegative(),
  protein: z.number().nonnegative(),
});

export const DailyPlanSchema = z.object({
  date: z.string(),                         // ISO date
  workout: z.object({ title: z.string(), focus: z.string(), items: z.array(z.string()) }).nullable(),
  meals: z.array(MealSchema),
  hydration: z.object({ targetMl: z.number().int().positive() }),
  recovery: z.object({ sleepTarget: z.string(), notes: z.string() }),
  tasks: z.array(z.string()),
});
export type DailyPlan = z.infer<typeof DailyPlanSchema>;
```

## Weekly Plan (US5)

```ts
export const WeeklyPlanSchema = z.object({
  weekOf: z.string(),                       // ISO date of week start
  focus: z.string(),
  days: z.array(DailyPlanSchema).length(7), // internally consistent (FR-021)
});
export type WeeklyPlan = z.infer<typeof WeeklyPlanSchema>;
```

**Rules**: plans are internally consistent and adapt to progress across requests (FR-020–022).
Absent inputs still yield a valid, sensible plan for cold-start users (SC-008).

---

## Validation & repair (applies to all schemas)

- Model output is parsed then `schema.parse`d.
- On failure: **one** bounded repair (re-prompt including the Zod error). Still invalid →
  `AiError('OUTPUT_VALIDATION_FAILED')`. No partial/unvalidated data is ever returned.
- The same schema instance is used to (a) derive the model's JSON Schema and (b) validate the
  response — guaranteeing they never drift.
