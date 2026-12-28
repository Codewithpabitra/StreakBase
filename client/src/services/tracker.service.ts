import api from "../lib/api";

import type {
  Tracker,
  CreateTrackerInput,
  UpdateTrackerInput,
} from "../types/tracker.types";

interface TrackerListResponse {
  success: boolean;
  data: {
    trackers: Tracker[];
  };
}

interface SingleTrackerResponse {
  success: boolean;
  data: {
    tracker: Tracker;
  };
}

export const getTrackers = async (): Promise<Tracker[]> => {
  const { data } = await api.get<TrackerListResponse>("/trackers");
  return data.data.trackers;
};

export const createTracker = async (
  input: CreateTrackerInput,
): Promise<Tracker> => {
  console.log("Creating tracker with:", input);

  const { data } = await api.post<SingleTrackerResponse>(
    "/trackers",
    {
      name: input.name,
      description: input.description,
      color: input.color,
    },
  );

  console.log("Created tracker response:", data.data.tracker);

  return data.data.tracker;
};

export const updateTracker = async (
  trackerId: string,
  input: UpdateTrackerInput,
): Promise<Tracker> => {
  const { data } = await api.patch<SingleTrackerResponse>(
    `/trackers/${trackerId}`,
    input,
  );

  return data.data.tracker;
};

export const deleteTracker = async (
  trackerId: string,
): Promise<void> => {
  await api.delete(`/trackers/${trackerId}`);
};