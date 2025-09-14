import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Habit } from "@/types/habit";
import { getHabits, addHabit, toggleHabit } from "@/api";

export function useHabits() {
  const queryClient = useQueryClient();

  // Fetch habits
  const { data: habits = [], isLoading } = useQuery<Habit[]>(["habits"], getHabits);

  // Add habit mutation
  const addHabitMutation = useMutation(addHabit, {
    onSuccess: () => queryClient.invalidateQueries(["habits"]),
  });

  // Toggle habit mutation
  const toggleHabitMutation = useMutation(toggleHabit, {
    onSuccess: () => queryClient.invalidateQueries(["habits"]),
  });

  return {
    habits,
    isLoading,
    addHabit: addHabitMutation.mutateAsync,
    toggleHabit: toggleHabitMutation.mutateAsync,
  };
}
