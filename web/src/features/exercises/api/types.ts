export type ExerciseDifficulty = 'beginner' | 'intermediate' | 'advanced';

export type ExerciseListItem = {
  id: string;
  name: string;
  category: string | null;
  muscleGroup: string | null;
  difficulty: string | null;
  isFavorite: boolean;
  equipmentWarning?: boolean;
};

export type ExerciseListResponse = {
  items: ExerciseListItem[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type ExerciseDetail = {
  id: string;
  name: string;
  category: string | null;
  muscleGroup: string | null;
  targetedMuscles: string[];
  difficulty: string | null;
  instructions: string | null;
  commonMistakes: string | null;
  equipment: string[];
  mediaUrl: string | null;
  isFavorite: boolean;
  equipmentWarning: boolean;
  injuryWarning: boolean;
};

export type ExerciseFilters = {
  search?: string;
  category?: string;
  muscleGroup?: string;
  difficulty?: ExerciseDifficulty;
  favoritesOnly?: boolean;
  page?: number;
  pageSize?: number;
};

export type FavoriteResult = {
  exerciseId: string;
  favorited: boolean;
};
