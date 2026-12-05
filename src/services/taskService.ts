import { sampleTasks } from '../data/sampleTasks'
import type { Task, TaskInput } from '../types/task'

// Replace this adapter with Supabase queries when the backend is introduced.
let tasks = [...sampleTasks]

export const taskService = {
  async list(): Promise<Task[]> { return [...tasks] },
  async create(input: TaskInput): Promise<Task> {
    const task: Task = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() }
    tasks = [task, ...tasks]
    return task
  },
  async update(id: string, input: TaskInput): Promise<Task> {
    const task = tasks.find((item) => item.id === id)
    if (!task) throw new Error('Task not found')
    const updated = { ...task, ...input }
    tasks = tasks.map((item) => item.id === id ? updated : item)
    return updated
  },
  async remove(id: string): Promise<void> { tasks = tasks.filter((item) => item.id !== id) },
}
