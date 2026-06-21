export interface Food {
  id: string;
  name: string;
  unit: string;
  p100: number; // Protein per 100g/ml
  leu100: number; // Leucine per 100g/ml (mg)
  fe100: number; // Iron per 100g/ml (mg)
  ca100: number; // Calcium per 100g/ml (mg)
  kcal100: number; // Kcal per 100g/ml
  tag: string;
}

export interface WorkoutType {
  id: string;
  abbr: string;
  name: string;
  met: number;
}

export interface MealItem {
  id: string; // references Food.id
  g: number;  // grams or ml
}

export interface DailyMealData {
  breakfast: MealItem[];
  lunch: MealItem[];
  dinner: MealItem[];
  snack: MealItem[];
}

export interface DailyWorkoutLog {
  workoutId: string;
  duration: number;
  weight: number;
  burnedKcal: number;
}

export interface DailyTrackerLog {
  meal?: boolean;
  workout?: boolean;
  workoutKcal?: number;
  meals?: DailyMealData;
  workoutLog?: DailyWorkoutLog | null;
}
