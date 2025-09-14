export interface Habit {
  id: string;
  name: string;
  description?: string;
  color: string;
  createdAt: Date;
  completedDates: string[]; // Array of date strings (YYYY-MM-DD)
  currentStreak: number;
  longestStreak: number;
}

export interface HabitCompletion {
  habitId: string;
  date: string; // YYYY-MM-DD format
  completed: boolean;
}