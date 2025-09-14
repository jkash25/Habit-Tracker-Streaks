import axios from "axios";
import { Habit } from "@/types/habit";

const API_BASE = "http://127.0.0.1:5000";

// Axios instance with JWT header
const api = axios.create({
  baseURL: API_BASE,
});

// Interceptor to add token automatically
api.interceptors.request.use(config => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
  }
  return config;
});

export const getHabits = async (): Promise<Habit[]> => {
  const resp = await api.get("/habits");
  return resp.data;
};

export const addHabit = async (habit: Omit<Habit, "id" | "createdAt" | "completedDates" | "currentStreak" | "longestStreak">): Promise<Habit> => {
  const resp = await api.post("/habits", habit);
  return resp.data;
};

export const toggleHabit = async (habitId: string): Promise<Habit> => {
  const resp = await api.patch(`/habits/${habitId}/toggle`);
  return resp.data;
};
