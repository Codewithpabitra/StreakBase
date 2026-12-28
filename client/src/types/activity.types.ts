export interface DailyEntry {
  _id: string;
  userId: string;
  trackerId: string;
  date: string;
  completed: boolean;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SaveDailyEntryInput {
  date: string;
  completed: boolean;
  note?: string;
}

export interface DailyEntryResponse {
  success: boolean;
  data: DailyEntry | DailyEntry[];
}