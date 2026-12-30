export interface DailyTask {
  _id: string;
  userId: string;
  trackerId: string;
  date: string;
  title: string;
  completed: boolean;
  completedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDailyTaskInput {
  date: string;
  title: string;
}

export interface UpdateDailyTaskInput {
  date?: string;
  title?: string;
}

export interface DailyTaskResponse {
  success: boolean;
  data: DailyTask | DailyTask[];
}