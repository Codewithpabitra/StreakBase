export type TrackerColor = "blue" | "orange" | "green" | "purple" | "pink";

export interface Tracker {
  _id: string;
  name: string;
  description?: string;
  color: TrackerColor;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTrackerInput {
  name: string;
  description?: string;
  color?: TrackerColor;
}

export interface UpdateTrackerInput {
  name?: string;
  description?: string;
  color?: TrackerColor;
  isActive?: boolean;
}

export interface TrackerResponse {
  success: boolean;
  data: Tracker | Tracker[];
  message?: string;
}