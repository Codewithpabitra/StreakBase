import api from "../lib/api";
import type {
  DailyEntry,
  DailyEntryResponse,
  SaveDailyEntryInput,
} from "../types/activity.types";

export const getDailyEntries = async (
  trackerId?: string,
): Promise<DailyEntry[]> => {
  const { data } = await api.get<DailyEntryResponse>("/entries", {
    params: trackerId ? { trackerId } : {},
  });

  return data.data as DailyEntry[];
};

export const saveDailyEntry = async (
  trackerId: string,
  input: SaveDailyEntryInput,
): Promise<DailyEntry> => {
  const { data } = await api.put<DailyEntryResponse>(
    `/entries/${trackerId}`,
    input,
  );

  return data.data as DailyEntry;
};