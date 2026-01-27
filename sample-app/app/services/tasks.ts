import { Task, TaskFilters, TaskFormData } from '@/types/task';
import { PaginatedResponse, PaginationParams, SortParams } from '@/types/api';
import { mockTasks } from './mock-data/tasks';
import { mockProjects } from './mock-data/projects';
import { mockUsers } from './mock-data/users';

// Simulate API delay with randomization
// Generates a random delay around the target median (±40% variation)
const delay = (medianMs: number) => {
  const variance = 0.4; // 40% variance
  const min = medianMs * (1 - variance);
  const max = medianMs * (1 + variance);
  const randomDelay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, randomDelay));
};

// In-memory store
let tasks: Task[] = [...mockTasks].map(t => ({
  ...t,
  dueDate: t.dueDate ? new Date(t.dueDate) : undefined,
  createdAt: new Date(t.createdAt),
  updatedAt: new Date(t.updatedAt),
}));

export async function getTasks(
  params?: {
    pagination?: PaginationParams;
    sort?: SortParams;
    filters?: TaskFilters;
  }
): Promise<PaginatedResponse<Task>> {
  await delay(500);

  let filtered = [...tasks];

  // Apply filters
  if (params?.filters) {
    const { status, priority, projectId, assigneeId, tags, search } = params.filters;

    if (status?.length) {
      filtered = filtered.filter(t => status.includes(t.status));
    }

    if (priority?.length) {
      filtered = filtered.filter(t => priority.includes(t.priority));
    }

    if (projectId) {
      filtered = filtered.filter(t => t.projectId === projectId);
    }

    if (assigneeId) {
      filtered = filtered.filter(t => t.assigneeId === assigneeId);
    }

    if (tags?.length) {
      filtered = filtered.filter(t => t.tags.some(tag => tags.includes(tag)));
    }

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(searchLower) ||
        t.description.toLowerCase().includes(searchLower) ||
        t.projectName.toLowerCase().includes(searchLower)
      );
    }
  }

  // Apply sorting
  if (params?.sort) {
    const { field, order } = params.sort;
    filtered.sort((a, b) => {
      const aVal = a[field as keyof Task];
      const bVal = b[field as keyof Task];

      if (aVal instanceof Date && bVal instanceof Date) {
        return order === 'asc' ? aVal.getTime() - bVal.getTime() : bVal.getTime() - aVal.getTime();
      }

      if (aVal === undefined && bVal === undefined) return 0;
      if (aVal === undefined) return 1;
      if (bVal === undefined) return -1;

      const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return order === 'asc' ? comparison : -comparison;
    });
  }

  // Apply pagination
  const page = params?.pagination?.page || 1;
  const pageSize = params?.pagination?.pageSize || 20;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const paginated = filtered.slice(start, end);

  return {
    data: paginated,
    pagination: {
      page,
      pageSize,
      total: filtered.length,
      totalPages: Math.ceil(filtered.length / pageSize),
    },
  };
}

export async function getTaskById(id: string): Promise<Task | null> {
  await delay(300);
  return tasks.find(t => t.id === id) || null;
}

export async function createTask(data: TaskFormData): Promise<Task> {
  await delay(600);

  const project = mockProjects.find(p => p.id === data.projectId);
  const assignee = data.assigneeId ? mockUsers.find(u => u.id === data.assigneeId) : undefined;

  const newTask: Task = {
    ...data,
    id: `task-${Date.now()}`,
    projectName: project?.name || 'Unknown Project',
    assigneeName: assignee?.name,
    assigneeAvatar: assignee?.avatar,
    createdAt: new Date(),
    updatedAt: new Date(),
    createdBy: 'current-user',
    dueDate: data.dueDate ? new Date(data.dueDate) : undefined,
  };

  tasks.unshift(newTask);
  return newTask;
}

export async function updateTask(id: string, data: Partial<TaskFormData>): Promise<Task> {
  await delay(600);

  const index = tasks.findIndex(t => t.id === id);
  if (index === -1) throw new Error('Task not found');

  // If project is being updated, get the project name
  let projectName = tasks[index].projectName;
  if (data.projectId) {
    const project = mockProjects.find(p => p.id === data.projectId);
    projectName = project?.name || 'Unknown Project';
  }

  // If assignee is being updated, get assignee details
  let assigneeName = tasks[index].assigneeName;
  let assigneeAvatar = tasks[index].assigneeAvatar;
  if (data.assigneeId) {
    const assignee = mockUsers.find(u => u.id === data.assigneeId);
    assigneeName = assignee?.name;
    assigneeAvatar = assignee?.avatar;
  }

  tasks[index] = {
    ...tasks[index],
    ...data,
    projectName,
    assigneeName,
    assigneeAvatar,
    updatedAt: new Date(),
    dueDate: data.dueDate ? new Date(data.dueDate) : tasks[index].dueDate,
  };

  return tasks[index];
}

export async function deleteTask(id: string): Promise<void> {
  await delay(400);
  tasks = tasks.filter(t => t.id !== id);
}

export async function getTaskStats() {
  await delay(300);

  const total = tasks.length;
  const byStatus = tasks.reduce((acc, task) => {
    acc[task.status] = (acc[task.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const byPriority = tasks.reduce((acc, task) => {
    acc[task.priority] = (acc[task.priority] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return {
    total,
    byStatus,
    byPriority,
  };
}
