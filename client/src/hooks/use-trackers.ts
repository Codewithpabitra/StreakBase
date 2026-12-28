import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getTrackers,
  createTracker,
  updateTracker,
  deleteTracker,
} from "../services/tracker.service";

import type {
  CreateTrackerInput,
  UpdateTrackerInput,
} from "../types/tracker.types";

const TRACKERS_KEY = ["trackers"];

export const useTrackers = () => {
  const queryClient = useQueryClient();

  const trackersQuery = useQuery({
    queryKey: TRACKERS_KEY,
    queryFn: getTrackers,
  });

  const createMutation = useMutation({
    mutationFn: (input: CreateTrackerInput) => createTracker(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TRACKERS_KEY }),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      trackerId,
      input,
    }: {
      trackerId: string;
      input: UpdateTrackerInput;
    }) => updateTracker(trackerId, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TRACKERS_KEY }),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTracker,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TRACKERS_KEY }),
  });

  return {
    trackers: trackersQuery.data ?? [],
    isLoading: trackersQuery.isLoading,
    error: trackersQuery.error,
    createTracker: createMutation.mutateAsync,
    updateTracker: updateMutation.mutateAsync,
    deleteTracker: deleteMutation.mutateAsync,
    isCreating: createMutation.isPending,
  };
};