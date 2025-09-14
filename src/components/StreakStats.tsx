import { Card } from "@/components/ui/card";
import { Flame, Target, TrendingUp, Calendar } from "lucide-react";
import { Habit } from "@/types/habit";

interface StreakStatsProps {
  habits: Habit[];
}

export const StreakStats = ({ habits }: StreakStatsProps) => {
  const totalHabits = habits.length;
  const today = new Date().toISOString().split('T')[0];
  const completedToday = habits.filter(habit => 
    habit.completedDates.includes(today)
  ).length;
  
  const totalCurrentStreak = habits.reduce((sum, habit) => sum + habit.currentStreak, 0);
  const longestStreak = Math.max(...habits.map(h => h.longestStreak), 0);
  
  const completionRate = totalHabits > 0 ? Math.round((completedToday / totalHabits) * 100) : 0;

  const stats = [
    {
      icon: Target,
      label: "Today's Progress",
      value: `${completedToday}/${totalHabits}`,
      description: `${completionRate}% complete`,
      color: "hsl(var(--success))",
    },
    {
      icon: Flame,
      label: "Active Streaks",
      value: totalCurrentStreak,
      description: "total days",
      color: "hsl(var(--streak))",
    },
    {
      icon: TrendingUp,
      label: "Best Streak",
      value: longestStreak,
      description: "days record",
      color: "hsl(var(--warning))",
    },
    {
      icon: Calendar,
      label: "Total Habits",
      value: totalHabits,
      description: "being tracked",
      color: "hsl(var(--primary))",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {stats.map((stat, index) => (
        <Card key={index} className="p-6 bg-card/50 backdrop-blur-sm border-border/50">
          <div className="flex items-center gap-3">
            <div 
              className="p-2 rounded-lg"
              style={{ backgroundColor: `${stat.color}20` }}
            >
              <stat.icon 
                className="w-5 h-5"
                style={{ color: stat.color }}
              />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-foreground">{stat.value}</span>
                <span className="text-xs text-muted-foreground">{stat.description}</span>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};