import { Project, ProjectFilters, ProjectFormData } from '@/types/project';
import { PaginatedResponse, PaginationParams, SortParams } from '@/types/api';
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
let projects: Project[] = [...mockProjects].map(p => ({
  ...p,
  startDate: new Date(p.startDate),
  endDate: p.endDate ? new Date(p.endDate) : undefined,
  createdAt: new Date(p.createdAt),
  updatedAt: new Date(p.updatedAt),
}));

export async function getProjects(
  params?: {
    pagination?: PaginationParams;
    sort?: SortParams;
    filters?: ProjectFilters;
  }
): Promise<PaginatedResponse<Project>> {
  await delay(500);

  let filtered = [...projects];

  // Apply filters
  if (params?.filters) {
    const { status, priority, managerId, search } = params.filters;

    if (status?.length) {
      filtered = filtered.filter(p => status.includes(p.status));
    }

    if (priority?.length) {
      filtered = filtered.filter(p => priority.includes(p.priority));
    }

    if (managerId) {
      filtered = filtered.filter(p => p.managerId === managerId);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchLower) ||
        p.description.toLowerCase().includes(searchLower) ||
        p.managerName.toLowerCase().includes(searchLower)
      );
    }
  }

  // Apply sorting
  if (params?.sort) {
    const { field, order } = params.sort;
    filtered.sort((a, b) => {
      const aVal = a[field as keyof Project];
      const bVal = b[field as keyof Project];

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
  const pageSize = params?.pagination?.pageSize || 10;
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

export async function getProjectById(id: string): Promise<Project | null> {
  await delay(300);
  return projects.find(p => p.id === id) || null;
}

export async function createProject(data: ProjectFormData): Promise<Project> {
  await delay(600);

  const manager = mockUsers.find(u => u.id === data.managerId);

  const newProject: Project = {
    id: `proj-${Date.now()}`,
    name: data.name,
    description: data.description,
    status: data.status,
    priority: data.priority,
    startDate: new Date(data.startDate),
    endDate: data.endDate ? new Date(data.endDate) : undefined,
    budget: data.budget,
    progress: 0,
    managerId: data.managerId,
    managerName: manager?.name || 'Unknown',
    teamMemberIds: data.teamMemberIds,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  projects.unshift(newProject);
  return newProject;
}

export async function updateProject(id: string, data: Partial<ProjectFormData>): Promise<Project> {
  await delay(600);

  const index = projects.findIndex(p => p.id === id);
  if (index === -1) throw new Error('Project not found');

  // If manager is being updated, get the manager name
  let managerName = projects[index].managerName;
  if (data.managerId) {
    const manager = mockUsers.find(u => u.id === data.managerId);
    managerName = manager?.name || 'Unknown';
  }

  projects[index] = {
    ...projects[index],
    ...data,
    managerName,
    updatedAt: new Date(),
    startDate: data.startDate ? new Date(data.startDate) : projects[index].startDate,
    endDate: data.endDate ? new Date(data.endDate) : projects[index].endDate,
  };

  return projects[index];
}

export async function deleteProject(id: string): Promise<void> {
  await delay(400);
  projects = projects.filter(p => p.id !== id);
}

export async function getProjectStats() {
  await delay(300);

  const total = projects.length;
  const byStatus = projects.reduce((acc, project) => {
    acc[project.status] = (acc[project.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const byPriority = projects.reduce((acc, project) => {
    acc[project.priority] = (acc[project.priority] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return {
    total,
    byStatus,
    byPriority,
  };
}
