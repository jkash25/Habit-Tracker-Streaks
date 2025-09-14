import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Flame, Calendar } from "lucide-react";
import { Habit } from "@/types/habit";
import { cn } from "@/lib/utils";

interface HabitCardProps {
  habit: Habit;
  isCompletedToday: boolean;
  onToggleComplete: (habitId: string) => void;
}

export const HabitCard = ({ habit, isCompletedToday, onToggleComplete }: HabitCardProps) => {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleComplete = () => {
    setIsAnimating(true);
    onToggleComplete(habit.id);
    setTimeout(() => setIsAnimating(false), 600);
  };

  const getStreakColor = (streak: number) => {
    if (streak >= 30) return "hsl(var(--streak))";
    if (streak >= 7) return "hsl(var(--warning))";
    return "hsl(var(--success))";
  };

  return (
    <Card className="p-6 bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/30 transition-all duration-300">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-foreground mb-1">{habit.name}</h3>
          {habit.description && (
            <p className="text-sm text-muted-foreground">{habit.description}</p>
          )}
        </div>
        <div 
          className="w-3 h-3 rounded-full"
          style={{ backgroundColor: habit.color }}
        />
      </div>

      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-streak" />
          <span className="text-sm font-medium">
            Current: <span style={{ color: getStreakColor(habit.currentStreak) }}>
              {habit.currentStreak} days
            </span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">
            Best: {habit.longestStreak} days
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Badge 
          variant={isCompletedToday ? "default" : "secondary"}
          className={cn(
            "transition-all duration-300",
            isCompletedToday && "bg-success text-success-foreground hover:bg-success/90"
          )}
        >
          {isCompletedToday ? "Completed Today" : "Pending"}
        </Badge>
        
        <Button
          onClick={handleComplete}
          size="sm"
          variant={isCompletedToday ? "secondary" : "default"}
          className={cn(
            "transition-all duration-300",
            isCompletedToday && "bg-success hover:bg-success/90 text-success-foreground",
            isAnimating && "scale-110 shadow-lg"
          )}
        >
          <Check className={cn(
            "w-4 h-4 transition-all duration-300",
            isAnimating && "rotate-180"
          )} />
          {isCompletedToday ? "Done" : "Mark Complete"}
        </Button>
      </div>
    </Card>
  );
};