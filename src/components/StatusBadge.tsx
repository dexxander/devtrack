import type { TaskPriority, TaskStatus } from "../types/task";

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <span className={`badge status-${status.toLowerCase().replace(" ", "-")}`}>
      <i />
      {status}
    </span>
  );
}
export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return (
    <span className={`priority priority-${priority.toLowerCase()}`}>
      <i />
      {priority}
    </span>
  );
}
