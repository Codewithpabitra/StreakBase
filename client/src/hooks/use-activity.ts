
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getDailyEntries, saveDailyEntry } from "../services/activity.service";
import type { SaveDailyEntryInput } from "../types/activity.types";

export const useActivity = (trackerId?: string) => {
  const queryClient = useQueryClient();

  const entriesQuery = useQuery({
    queryKey: ["entries", trackerId],
    queryFn: () => getDailyEntries(trackerId),
    enabled: !!trackerId,
  });

  const saveMutation = useMutation({
    mutationFn: (input: SaveDailyEntryInput) =>
      saveDailyEntry(trackerId!, input),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["entries", trackerId],
      });

      queryClient.invalidateQueries({
        queryKey: ["stats", trackerId],
      });
    },
  });

  return {
    entries: entriesQuery.data ?? [],
    isLoading: entriesQuery.isLoading,
    error: entriesQuery.error,
    saveEntry: saveMutation.mutateAsync,
    isSaving: saveMutation.isPending,
  };
};