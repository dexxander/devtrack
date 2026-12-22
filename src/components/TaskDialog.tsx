import { useEffect, useState } from "react";
import { X } from "lucide-react";
import type { Task, TaskInput } from "../types/task";

interface TaskDialogProps {
  task?: Task | null;
  onClose: () => void;
  onSave: (input: TaskInput) => Promise<void>;
}
const blank: TaskInput = {
  title: "",
  description: "",
  priority: "Medium",
  status: "Pending",
  dueDate: "",
  isFavorite: false,
};

export function TaskDialog({ task, onClose, onSave }: TaskDialogProps) {
  const [form, setForm] = useState<TaskInput>(
    task
      ? {
          title: task.title,
          description: task.description,
          priority: task.priority,
          status: task.status,
          dueDate: task.dueDate,
          isFavorite: task.isFavorite,
        }
      : blank,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const fn = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [onClose]);
  const change = (key: keyof TaskInput, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSave(form);
      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Could not save this task. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <form className="dialog" onSubmit={submit}>
        <div className="dialog-head">
          <div>
            <span className="eyebrow">TASK DETAILS</span>
            <h2>{task ? "Edit task" : "Create a task"}</h2>
            <p>Keep your next step clear and actionable.</p>
          </div>
          <button
            className="icon-button"
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>
        <label className="field">
          Task name
          <input
            autoFocus
            required
            maxLength={100}
            placeholder="e.g. Prepare launch checklist"
            value={form.title}
            onChange={(e) => change("title", e.target.value)}
          />
        </label>
        <label className="field">
          Description <span className="optional">Optional</span>
          <textarea
            rows={4}
            maxLength={500}
            placeholder="Add a few details about this task..."
            value={form.description}
            onChange={(e) => change("description", e.target.value)}
          />
        </label>
        <div className="field-row">
          <label className="field">
            Priority
            <select
              value={form.priority}
              onChange={(e) => change("priority", e.target.value)}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </label>
          <label className="field">
            Status
            <select
              value={form.status}
              onChange={(e) => change("status", e.target.value)}
            >
              <option>Pending</option>
              <option>In Progress</option>
              <option>Completed</option>
            </select>
          </label>
        </div>
        <label className="field">
          Due date
          <input
            type="date"
            value={form.dueDate}
            onChange={(e) => change("dueDate", e.target.value)}
          />
        </label>
        <label className="favorite-field">
          <input
            type="checkbox"
            checked={form.isFavorite}
            onChange={(e) => {
              const isFavorite = e.target.checked;
              setForm((current) => ({ ...current, isFavorite }));
            }}
          />
          Favourite
        </label>
        {error && <p className="form-error">{error}</p>}
        <div className="dialog-actions">
          <button className="button secondary" type="button" onClick={onClose}>
            Cancel
          </button>
          <button className="button primary" type="submit" disabled={saving}>
            {saving ? "Saving…" : task ? "Save changes" : "Create task"}
          </button>
        </div>
      </form>
    </div>
  );
}
