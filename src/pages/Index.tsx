import { useHabits } from "@/hooks/useHabits";
import { HabitCard } from "@/components/HabitCard";
import { AddHabitDialog } from "@/components/AddHabitDialog";
import { StreakStats } from "@/components/StreakStats";
import { isCompletedToday } from "@/utils/habitUtils";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const { habits, isLoading, addHabit, toggleHabit } = useHabits();
  const { toast } = useToast();

  const handleAddHabit = async (newHabit: Omit<Habit, "id" | "createdAt" | "completedDates" | "currentStreak" | "longestStreak">) => {
    try {
      const habit = await addHabit(newHabit);
      toast({ title: "Habit created!", description: `"${habit.name}" added.` });
    } catch (err) {
      toast({ title: "Error", description: "Failed to add habit." });
    }
  };

  const handleToggleComplete = async (habitId: string) => {
    try {
      const updatedHabit = await toggleHabit(habitId);
      if (isCompletedToday(updatedHabit)) {
        toast({ title: "Great job!", description: "You completed a habit today! 🎉" });
      }
    } catch (err) {
      toast({ title: "Error", description: "Failed to toggle habit." });
    }
  };

  if (isLoading) return <p>Loading habits...</p>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background/95">
      <div className="container mx-auto px-4 py-8">
        {/* Header + Add button */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold">Habit Tracker</h1>
          <AddHabitDialog onAddHabit={handleAddHabit} />
        </div>

        {/* Stats */}
        <StreakStats habits={habits} />

        {/* Habit cards */}
        {habits.length === 0 ? (
          <p>No habits yet. Add one above!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {habits.map(habit => (
              <HabitCard
                key={habit.id}
                habit={habit}
                isCompletedToday={isCompletedToday(habit)}
                onToggleComplete={() => handleToggleComplete(habit.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
