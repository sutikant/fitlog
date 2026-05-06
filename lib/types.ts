export type Workout = {
  id: number;
  type: string;
  detail: string;
  icon: string;
  duration_minutes: number;
  calories_burned: number | null;
  created_at: string;
};

export type WorkoutStats = {
  today_minutes: number;
  today_calories: number;
  week_days: number;
  week_goal: number;
  streak_days: number;
  streak_record: number;
};
