import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getDailyTasks,
  createDailyTask,
  updateDailyTask,
  toggleDailyTask,
  deleteDailyTask,
} from "../services/activity.service";

import type {
  CreateDailyTaskInput,
  UpdateDailyTaskInput,
} from "../types/activity.types";

export const useActivity = (trackerId?: string, date?: string) => {
  const queryClient = useQueryClient();

  const queryKey = ["tasks", trackerId, date];

  const tasksQuery = useQuery({
    queryKey,
    queryFn: () => getDailyTasks(trackerId!, date),
    enabled: !!trackerId,
  });

  const invalidate = async () => {
    if (!trackerId) return;

    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["tasks", trackerId],
      }),

      queryClient.invalidateQueries({
        queryKey: ["stats", trackerId],
      }),

      queryClient.invalidateQueries({
        queryKey: ["activity", trackerId],
      }),
    ]);
  };

  const createMutation = useMutation({
    mutationFn: (input: CreateDailyTaskInput) =>
      createDailyTask(trackerId!, input),
    onSuccess: invalidate,
  });

  const updateMutation = useMutation({
    mutationFn: ({
      taskId,
      input,
    }: {
      taskId: string;
      input: UpdateDailyTaskInput;
    }) => updateDailyTask(taskId, input),
    onSuccess: invalidate,
  });

  const toggleMutation = useMutation({
    mutationFn: toggleDailyTask,
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteDailyTask,
    onSuccess: invalidate,
  });

  return {
    tasks: tasksQuery.data ?? [],
    isLoading: tasksQuery.isLoading,
    error: tasksQuery.error,

    createTask: createMutation.mutateAsync,
    updateTask: updateMutation.mutateAsync,
    toggleTask: toggleMutation.mutateAsync,
    deleteTask: deleteMutation.mutateAsync,

    isCreating: createMutation.isPending,
  };
};