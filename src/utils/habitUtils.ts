import { Habit } from '@/types/habit';

export const calculateStreak = (completedDates: string[]): { current: number; longest: number } => {
  if (completedDates.length === 0) {
    return { current: 0, longest: 0 };
  }

  // Sort dates in descending order (most recent first)
  const sortedDates = completedDates.sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
  
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  
  // Check current streak (from today backwards)
  let currentDate = new Date(today);
  let dateIndex = 0;
  
  while (dateIndex < sortedDates.length) {
    const currentDateStr = currentDate.toISOString().split('T')[0];
    
    if (sortedDates[dateIndex] === currentDateStr) {
      currentStreak++;
      dateIndex++;
    } else if (currentDateStr === todayStr && sortedDates[dateIndex] !== todayStr) {
      // Today not completed, but we still check yesterday
      // Move to yesterday without incrementing streak
    } else {
      break; // Streak broken
    }
    
    // Move to previous day
    currentDate.setDate(currentDate.getDate() - 1);
  }
  
  // Calculate longest streak
  if (sortedDates.length === 1) {
    longestStreak = 1;
  } else {
    tempStreak = 1;
    
    for (let i = 0; i < sortedDates.length - 1; i++) {
      const currentDate = new Date(sortedDates[i]);
      const nextDate = new Date(sortedDates[i + 1]);
      
      // Check if dates are consecutive
      const daysDiff = Math.abs(currentDate.getTime() - nextDate.getTime()) / (1000 * 60 * 60 * 24);
      
      if (daysDiff === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    
    longestStreak = Math.max(longestStreak, tempStreak);
  }
  
  return { current: currentStreak, longest: longestStreak };
};

export const isCompletedToday = (habit: Habit): boolean => {
  const today = new Date().toISOString().split('T')[0];
  return habit.completedDates.includes(today);
};

export const toggleHabitCompletion = (habit: Habit): Habit => {
  const today = new Date().toISOString().split('T')[0];
  const isCompleted = habit.completedDates.includes(today);
  
  let newCompletedDates: string[];
  
  if (isCompleted) {
    // Remove today from completed dates
    newCompletedDates = habit.completedDates.filter(date => date !== today);
  } else {
    // Add today to completed dates
    newCompletedDates = [...habit.completedDates, today];
  }
  
  // Recalculate streaks
  const { current, longest } = calculateStreak(newCompletedDates);
  
  return {
    ...habit,
    completedDates: newCompletedDates,
    currentStreak: current,
    longestStreak: Math.max(longest, habit.longestStreak),
  };
};