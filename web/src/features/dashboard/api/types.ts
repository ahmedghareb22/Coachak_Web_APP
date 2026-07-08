export type MetricProgress = {
  current: number;
  target: number | null;
  unit: string;
  known: boolean;
};

export type DashboardSummary = {
  greeting: {
    name: string | null;
    partOfDay: 'morning' | 'afternoon' | 'evening';
  };
  calories: MetricProgress;
  protein: MetricProgress;
  workouts: {
    completedToday: number;
    completedThisWeek: number;
    weeklyTarget: number;
    known: boolean;
  };
  recovery: {
    latestScore: number | null;
    trend: 'up' | 'down' | 'flat' | null;
    known: boolean;
  };
  weeklyGoal: MetricProgress;
  streak: {
    currentDays: number;
    known: boolean;
  };
  generatedAt: string;
};

export type DailyPlan = {
  date: string;
  workout: {
    title: string;
    focus: string;
    items: string[];
  } | null;
  meals: Array<{
    mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    description: string;
    calories: number;
    protein: number;
  }>;
  hydration: { targetMl: number };
  recovery: { sleepTarget: string; notes: string };
  tasks: string[];
};

export type DashboardRecommendation = {
  type: string;
  recommendation: string;
  reason: string;
  suggestedAction: string;
  confidence?: number;
};

export type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  readAt: string | null;
  createdAt: string;
};

export type NotificationsResponse = {
  items: NotificationItem[];
  unreadCount: number;
  nextCursor: string | null;
};
