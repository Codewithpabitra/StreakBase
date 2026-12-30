import api from "../lib/api";

import type {
  DailyTask,
  DailyTaskResponse,
  CreateDailyTaskInput,
  UpdateDailyTaskInput,
} from "../types/activity.types";

export const getDailyTasks = async (
  trackerId: string,
  date?: string,
): Promise<DailyTask[]> => {
  const { data } = await api.get<DailyTaskResponse>(
    `/tasks/${trackerId}`,
    {
      params: date ? { date } : {},
    },
  );

  return data.data as DailyTask[];
};

export const createDailyTask = async (
  trackerId: string,
  input: CreateDailyTaskInput,
): Promise<DailyTask> => {
  const { data } = await api.post<DailyTaskResponse>(
    `/tasks/${trackerId}`,
    input,
  );

  return data.data as DailyTask;
};

export const updateDailyTask = async (
  taskId: string,
  input: UpdateDailyTaskInput,
): Promise<DailyTask> => {
  const { data } = await api.patch<DailyTaskResponse>(
    `/tasks/${taskId}`,
    input,
  );

  return data.data as DailyTask;
};

export const toggleDailyTask = async (
  taskId: string,
): Promise<DailyTask> => {
  const { data } = await api.patch<DailyTaskResponse>(
    `/tasks/${taskId}/toggle`,
  );

  return data.data as DailyTask;
};

export const deleteDailyTask = async (
  taskId: string,
): Promise<void> => {
  await api.delete(`/tasks/${taskId}`);
};