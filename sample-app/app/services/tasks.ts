import { Task, TaskFilters, TaskFormData } from '@/types/task';
import { PaginatedResponse, PaginationParams, SortParams } from '@/types/api';

export async function getTasks(
  params?: {
    pagination?: PaginationParams;
    sort?: SortParams;
    filters?: TaskFilters;
  }
): Promise<PaginatedResponse<Task>> {
  const searchParams = new URLSearchParams();

  // Add pagination
  if (params?.pagination) {
    searchParams.set('page', params.pagination.page.toString());
    searchParams.set('pageSize', params.pagination.pageSize.toString());
  }

  // Add sorting
  if (params?.sort) {
    searchParams.set('sortField', params.sort.field);
    searchParams.set('sortOrder', params.sort.order);
  }

  // Add filters
  if (params?.filters) {
    if (params.filters.status?.length) {
      searchParams.set('status', params.filters.status.join(','));
    }
    if (params.filters.priority?.length) {
      searchParams.set('priority', params.filters.priority.join(','));
    }
    if (params.filters.projectId) {
      searchParams.set('projectId', params.filters.projectId);
    }
    if (params.filters.assigneeId) {
      searchParams.set('assigneeId', params.filters.assigneeId);
    }
    if (params.filters.tags?.length) {
      searchParams.set('tags', params.filters.tags.join(','));
    }
    if (params.filters.search) {
      searchParams.set('search', params.filters.search);
    }
  }

  const response = await fetch(`/api/tasks?${searchParams.toString()}`);

  if (!response.ok) {
    throw new Error('Failed to fetch tasks');
  }

  const data = await response.json();

  // Convert date strings back to Date objects
  data.data = data.data.map((t: any) => ({
    ...t,
    dueDate: t.dueDate ? new Date(t.dueDate) : undefined,
    createdAt: new Date(t.createdAt),
    updatedAt: new Date(t.updatedAt),
  }));

  return data;
}

export async function getTaskById(id: string): Promise<Task | null> {
  const response = await fetch(`/api/tasks/${id}`);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error('Failed to fetch task');
  }

  const task = await response.json();

  // Convert date strings back to Date objects
  return {
    ...task,
    dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
    createdAt: new Date(task.createdAt),
    updatedAt: new Date(task.updatedAt),
  };
}

export async function createTask(data: TaskFormData): Promise<Task> {
  const response = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create task');
  }

  const task = await response.json();

  // Convert date strings back to Date objects
  return {
    ...task,
    dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
    createdAt: new Date(task.createdAt),
    updatedAt: new Date(task.updatedAt),
  };
}

export async function updateTask(id: string, data: Partial<TaskFormData>): Promise<Task> {
  const response = await fetch(`/api/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update task');
  }

  const task = await response.json();

  // Convert date strings back to Date objects
  return {
    ...task,
    dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
    createdAt: new Date(task.createdAt),
    updatedAt: new Date(task.updatedAt),
  };
}

export async function deleteTask(id: string): Promise<void> {
  const response = await fetch(`/api/tasks/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete task');
  }
}

export async function getTaskStats() {
  const response = await fetch('/api/tasks/stats');

  if (!response.ok) {
    throw new Error('Failed to fetch task stats');
  }

  return await response.json();
}
