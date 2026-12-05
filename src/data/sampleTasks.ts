import type { Task } from '../types/task'

const day = (offset: number) => {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  return date.toISOString().slice(0, 10)
}

export const sampleTasks: Task[] = [
  { id: 't1', title: 'Finalize product dashboard', description: 'Polish the analytics overview and align the chart styles with the new design system.', priority: 'High', status: 'In Progress', dueDate: day(2), createdAt: new Date(Date.now() - 86400000 * 1).toISOString() },
  { id: 't2', title: 'Review onboarding flow', description: 'Walk through the first run experience and note any friction points before release.', priority: 'Medium', status: 'Pending', dueDate: day(4), createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: 't3', title: 'Update API documentation', description: 'Document the latest endpoint changes and add clear request examples.', priority: 'Low', status: 'Completed', dueDate: day(-1), createdAt: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: 't4', title: 'Prepare sprint planning', description: 'Gather open items and prepare priorities for the upcoming sprint.', priority: 'High', status: 'Pending', dueDate: day(6), createdAt: new Date(Date.now() - 86400000 * 4).toISOString() },
  { id: 't5', title: 'Fix mobile navigation', description: 'Improve sidebar behavior on small screens and check keyboard interactions.', priority: 'Medium', status: 'In Progress', dueDate: day(1), createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
  { id: 't6', title: 'Audit accessibility states', description: 'Check focus indicators, labels, and contrast across the core views.', priority: 'Low', status: 'Completed', dueDate: day(3), createdAt: new Date(Date.now() - 86400000 * 6).toISOString() },
]
