
export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
  completedAt?: number; // Timestamp for when the task was completed
  subtasks: SubTask[];
  isExpanding?: boolean; // UI state for when AI is generating subtasks
}

export interface AIResponse {
  steps: string[];
}
