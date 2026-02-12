
export interface SetLog {
  weight: string;
  reps: string;
  completed: boolean;
  durationMinutes?: string; // New field for cardio
}

export type ExerciseType = 'strength' | 'cardio';

export interface Exercise {
  id: string;
  type: ExerciseType;
  name: string;
  // Strength fields (optional for cardio)
  warmUpSets?: string;
  workingSets?: number;
  targetReps?: string;
  rpe?: string;
  restMinutes?: string;
  substitute1?: string;
  substitute2?: string;
  // Cardio fields
  targetDuration?: string;
}

export interface WorkoutTemplate {
  id: string;
  dayName: string;
  description: string;
  exercises: Exercise[];
}

export interface WorkoutSession {
  id: string;
  templateId: string;
  date: string; // ISO string
  logs: Record<string, SetLog[]>; // exerciseId -> Array of SetLog
}

export type WeeklySchedule = Record<number, string | null>; // 0=Sunday, 1=Monday...

export type ViewState = 'dashboard' | 'logging' | 'templateEditor' | 'history' | 'scheduler' | 'onboarding' | 'settings' | 'terms';

export interface AppData {
  userName: string;
  themeColor: string;
  termsAccepted: boolean;
  templates: WorkoutTemplate[];
  history: WorkoutSession[];
  weeklySchedule: WeeklySchedule;
  lastUpdated: number;
}
