export type WorkoutStatus = 'in_progress' | 'completed' | 'abandoned';

export type WorkoutSet = {
  id: string;
  reps: number;
  weight: number;
  setOrder: number;
};

export type SessionExercise = {
  exerciseId: string;
  name: string;
  exerciseAvailable?: boolean;
  sets: WorkoutSet[];
  plannedDefaults?: {
    sets?: number;
    reps?: number;
    weight?: number;
  };
};

export type WorkoutSession = {
  id: string;
  workoutName: string;
  status: WorkoutStatus;
  startedAt: string;
  completedAt: string | null;
  durationMinutes: number | null;
  totalVolume: number;
  exercises: SessionExercise[];
};

export type ActiveWorkoutResponse = {
  workout: WorkoutSession | null;
};

export type CreateWorkoutInput = {
  workoutName?: string;
  templateId?: string;
  exerciseIds?: string[];
  force?: boolean;
};

export type LogSetInput = {
  exerciseId: string;
  reps: number;
  weight?: number;
  notes?: string;
};

export type PersonalRecordMetric = 'max_weight' | 'max_reps' | 'max_set_volume';

export type NewPersonalRecord = {
  metric: PersonalRecordMetric;
  value: number;
  previousValue: number | null;
};

export type LogSetResult = {
  set: WorkoutSet & { exerciseId: string };
  newPersonalRecords: NewPersonalRecord[];
};

export type WorkoutSummary = {
  id: string;
  durationMinutes: number;
  exerciseCount: number;
  setCount: number;
  totalVolume: number;
  caloriesBurned?: number;
  personalRecordsAchieved?: number;
};

export type WorkoutHistoryItem = {
  id: string;
  workoutName: string;
  completedAt: string;
  durationMinutes: number;
  setCount: number;
  totalVolume: number;
  exerciseCount: number;
};

export type WorkoutHistoryResponse = {
  items: WorkoutHistoryItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type PersonalRecordEntry = {
  metric: string;
  value: number;
  unit: string;
  achievedAt: string;
};

export type PersonalRecordGroup = {
  exerciseId: string;
  exerciseName: string;
  records: PersonalRecordEntry[];
};

export type PersonalRecordsResponse = {
  items: PersonalRecordGroup[];
};

export type TemplateListItem = {
  id: string;
  name: string;
  exerciseCount: number;
  updatedAt: string;
};

export type TemplateListResponse = {
  items: TemplateListItem[];
};

export type TemplateItem = {
  id: string;
  exerciseId: string;
  exerciseName: string;
  sortOrder: number;
  defaultSets: number | null;
  defaultReps: number | null;
  defaultWeight: number | null;
  exerciseAvailable: boolean;
};

export type TemplateDetail = {
  id: string;
  name: string;
  items: TemplateItem[];
};

export type TemplateItemInput = {
  exerciseId: string;
  sortOrder: number;
  defaultSets?: number;
  defaultReps?: number;
  defaultWeight?: number;
};

export type CreateTemplateInput = {
  name: string;
  items: TemplateItemInput[];
};

export type UpdateTemplateInput = {
  name?: string;
  items?: TemplateItemInput[];
};

export type Weekday = 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat';

export type ScheduleEntry = {
  weekday: Weekday;
  templateId: string | null;
  templateName: string | null;
  isWorkoutDay: boolean;
};

export type ScheduleResponse = {
  workoutDays: string[];
  entries: ScheduleEntry[];
};
