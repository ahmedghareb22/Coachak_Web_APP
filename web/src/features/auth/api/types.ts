import type { AuthUser } from '@/stores/session-store';

export type LoginResponse = {
  accessToken: string;
  expiresIn: number;
  user: AuthUser;
};

export type ProfileResponse = AuthUser & {
  age: number | null;
  gender: string | null;
  heightCm: number | null;
  weightKg: number | null;
  goal: string | null;
  activityLevel: string | null;
  fitnessLevel: string | null;
  preferredLanguage: string | null;
  emailVerified: boolean;
};

export type OnboardingResponse = {
  goal: string | null;
  experienceLevel: string | null;
  equipment: string[];
  workoutDays: string[];
  dietaryPreferences: string[];
  allergies: string[];
  injuries: string[];
  completed: boolean;
  missing: string[];
};

export type SessionItem = {
  id: string;
  current: boolean;
  userAgent: string | null;
  ipAddress: string | null;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
};
