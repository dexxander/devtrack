import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CalendarDays,
  MoreHorizontal,
  Star,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import type { Task } from "../types/task";
import { PriorityBadge, StatusBadge } from "./StatusBadge";

interface TaskTableProps {
  tasks: Task[];
  onSelect: (task: Task) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  sort: "createdAt" | "dueDate";
  direction: "asc" | "desc";
  onSort: (sort: "createdAt" | "dueDate") => void;
}
const date = (value: string) =>
  value
    ? new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "No date";

export function TaskTable({
  tasks,
  onSelect,
  onEdit,
  onDelete,
  sort,
  direction,
  onSort,
}: TaskTableProps) {
  const [menu, setMenu] = useState<string | null>(null);
  const heading = (label: string, key: "createdAt" | "dueDate") => (
    <button className="sort-button" onClick={() => onSort(key)}>
      {label}
      {sort === key ? (
        direction === "asc" ? (
          <ArrowUp size={13} />
        ) : (
          <ArrowDown size={13} />
        )
      ) : (
        <ArrowUpDown size={13} />
      )}
    </button>
  );
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th className="task-col">Task name</th>
            <th>Priority</th>
            <th>Status</th>
            <th>{heading("Due date", "dueDate")}</th>
            <th>{heading("Created", "createdAt")}</th>
            <th>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr
              key={task.id}
              onClick={() => onSelect(task)}
              className="task-row"
            >
              <td>
                <div className="task-name">
                  <span
                    className={`task-check ${task.status === "Completed" ? "checked" : ""}`}
                  >
                    {task.status === "Completed" ? "✓" : ""}
                  </span>
                  <div>
                    <strong>{task.title}</strong>
                    {task.description && <small>{task.description}</small>}
                    {task.isFavorite && (
                      <span className="favorite-marker">
                        <Star
                          size={11}
                          fill="currentColor"
                          aria-hidden="true"
                        />
                        Favourite
                      </span>
                    )}
                  </div>
                </div>
              </td>
              <td>
                <PriorityBadge priority={task.priority} />
              </td>
              <td>
                <StatusBadge status={task.status} />
              </td>
              <td>
                <span className="date-cell">
                  <CalendarDays size={14} />
                  {date(task.dueDate)}
                </span>
              </td>
              <td className="muted-cell">
                {new Date(task.createdAt).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })}
              </td>
              <td className="action-cell" onClick={(e) => e.stopPropagation()}>
                <button
                  className="delete-row-button"
                  title={`Delete ${task.title}`}
                  aria-label={`Delete ${task.title}`}
                  onClick={() => onDelete(task)}
                >
                  <Trash2 size={13} />
                  <span>Delete</span>
                </button>
                <button
                  className="icon-button more-button"
                  aria-label={`More actions for ${task.title}`}
                  onClick={() => setMenu(menu === task.id ? null : task.id)}
                >
                  <MoreHorizontal size={18} />
                </button>
                {menu === task.id && (
                  <div className="row-menu">
                    <button
                      onClick={() => {
                        onEdit(task);
                        setMenu(null);
                      }}
                    >
                      Edit task
                    </button>
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {tasks.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">
            <CalendarDays size={21} />
          </div>
          <h3>No tasks found</h3>
          <p>Try adjusting your filters or create a new task.</p>
        </div>
      )}
    </div>
  );
}
