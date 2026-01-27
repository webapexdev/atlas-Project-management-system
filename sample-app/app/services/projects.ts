import { Project, ProjectFilters, ProjectFormData } from '@/types/project';
import { PaginatedResponse, PaginationParams, SortParams } from '@/types/api';

export async function getProjects(
  params?: {
    pagination?: PaginationParams;
    sort?: SortParams;
    filters?: ProjectFilters;
  }
): Promise<PaginatedResponse<Project>> {
  const searchParams = new URLSearchParams();

  if (params?.pagination) {
    searchParams.set('page', params.pagination.page.toString());
    searchParams.set('pageSize', params.pagination.pageSize.toString());
  }

  if (params?.sort) {
    searchParams.set('sortField', params.sort.field);
    searchParams.set('sortOrder', params.sort.order);
  }

  if (params?.filters) {
    if (params.filters.status?.length) {
      searchParams.set('status', params.filters.status.join(','));
    }
    if (params.filters.priority?.length) {
      searchParams.set('priority', params.filters.priority.join(','));
    }
    if (params.filters.managerId) {
      searchParams.set('managerId', params.filters.managerId);
    }
    if (params.filters.search) {
      searchParams.set('search', params.filters.search);
    }
  }

  const url = '/api/projects?' + searchParams.toString();
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Failed to fetch projects');
  }

  const data = await response.json();

  data.data = data.data.map((p: any) => ({
    ...p,
    startDate: new Date(p.startDate),
    endDate: p.endDate ? new Date(p.endDate) : undefined,
    createdAt: new Date(p.createdAt),
    updatedAt: new Date(p.updatedAt),
  }));

  return data;
}

export async function getProjectById(id: string): Promise<Project | null> {
  const response = await fetch('/api/projects/' + id);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error('Failed to fetch project');
  }

  const project = await response.json();

  return {
    ...project,
    startDate: new Date(project.startDate),
    endDate: project.endDate ? new Date(project.endDate) : undefined,
    createdAt: new Date(project.createdAt),
    updatedAt: new Date(project.updatedAt),
  };
}

export async function createProject(data: ProjectFormData): Promise<Project> {
  const response = await fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to create project');
  }

  const project = await response.json();

  return {
    ...project,
    startDate: new Date(project.startDate),
    endDate: project.endDate ? new Date(project.endDate) : undefined,
    createdAt: new Date(project.createdAt),
    updatedAt: new Date(project.updatedAt),
  };
}

export async function updateProject(id: string, data: Partial<ProjectFormData>): Promise<Project> {
  const response = await fetch('/api/projects/' + id, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update project');
  }

  const project = await response.json();

  return {
    ...project,
    startDate: new Date(project.startDate),
    endDate: project.endDate ? new Date(project.endDate) : undefined,
    createdAt: new Date(project.createdAt),
    updatedAt: new Date(project.updatedAt),
  };
}

export async function deleteProject(id: string): Promise<void> {
  const response = await fetch('/api/projects/' + id, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete project');
  }
}

export async function getProjectStats() {
  const response = await fetch('/api/projects/stats');

  if (!response.ok) {
    throw new Error('Failed to fetch project stats');
  }

  return await response.json();
}
