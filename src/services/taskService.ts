import { supabase } from "../lib/supabase";
import type { Task, TaskInput, TaskPriority, TaskStatus } from "../types/task";

interface TaskRow {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  due_date: string | null;
  is_favorite: boolean;
  created_at: string;
}

function getClient() {
  if (!supabase)
    throw new Error(
      "Supabase is not configured. Add the required VITE_SUPABASE_* values and restart the app.",
    );
  return supabase;
}

async function getUserId() {
  const { data, error } = await getClient().auth.getUser();
  if (error) throw error;
  if (!data.user)
    throw new Error("Your session has expired. Please sign in again.");
  return data.user.id;
}

function fromRow(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    priority: row.priority,
    status: row.status,
    dueDate: row.due_date ?? "",
    isFavorite: row.is_favorite,
    createdAt: row.created_at,
  };
}

function toRow(input: TaskInput) {
  return {
    title: input.title.trim(),
    description: input.description.trim() || null,
    priority: input.priority,
    status: input.status,
    due_date: input.dueDate || null,
    is_favorite: input.isFavorite,
  };
}

export const taskService = {
  async list(): Promise<Task[]> {
    const { data, error } = await getClient()
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data as TaskRow[]).map(fromRow);
  },

  async get(id: string): Promise<Task> {
    const { data, error } = await getClient()
      .from("tasks")
      .select("*")
      .eq("id", id)
      .single();
    if (error) throw error;
    return fromRow(data as TaskRow);
  },

  async create(input: TaskInput): Promise<Task> {
    const userId = await getUserId();
    const { data, error } = await getClient()
      .from("tasks")
      .insert({ ...toRow(input), user_id: userId })
      .select("*")
      .single();
    if (error) throw error;
    return fromRow(data as TaskRow);
  },

  async update(id: string, input: TaskInput): Promise<Task> {
    const { data, error } = await getClient()
      .from("tasks")
      .update(toRow(input))
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw error;
    return fromRow(data as TaskRow);
  },

  async remove(id: string): Promise<void> {
    const { error } = await getClient().from("tasks").delete().eq("id", id);
    if (error) throw error;
  },
};
