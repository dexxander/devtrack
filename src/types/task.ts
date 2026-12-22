export type TaskStatus = "Pending" | "In Progress" | "Completed";
export type TaskPriority = "Low" | "Medium" | "High";

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  isFavorite: boolean;
  createdAt: string;
}

export type TaskInput = Omit<Task, "id" | "createdAt">;
