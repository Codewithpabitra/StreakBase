export type TrackerColor =
  | "blue"
  | "orange"
  | "green"
  | "purple"
  | "pink";

export type GoalType = "quantity" | "duration";

export interface TrackerGoal {
  type: GoalType;
  target: number;
  unit: string;
  startDate: string;
  deadline?: string;
}

export interface Tracker {
  _id: string;
  name: string;
  description?: string;
  color: TrackerColor;
  isActive: boolean;
  goal?: TrackerGoal;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTrackerInput {
  name: string;
  description?: string;
  color?: TrackerColor;
  goal?: TrackerGoal;
}

export interface UpdateTrackerInput {
  name?: string;
  description?: string;
  color?: TrackerColor;
  isActive?: boolean;
  goal?: TrackerGoal | null;
}

export interface TrackerResponse {
  success: boolean;
  data: Tracker | Tracker[];
  message?: string;
}