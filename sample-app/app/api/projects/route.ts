import { NextRequest, NextResponse } from 'next/server';
import { Project, ProjectFilters, ProjectFormData } from '@/types/project';
import { PaginationParams, SortParams } from '@/types/api';
import { mockProjects } from '@/app/services/mock-data/projects';
import { mockUsers } from '@/app/services/mock-data/users';

// Simulate API delay with randomization
const delay = (medianMs: number) => {
  const variance = 0.4;
  const min = medianMs * (1 - variance);
  const max = medianMs * (1 + variance);
  const randomDelay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, randomDelay));
};

// In-memory store
export let projects: Project[] = [...mockProjects].map(p => ({
  ...p,
  startDate: new Date(p.startDate),
  endDate: p.endDate ? new Date(p.endDate) : undefined,
  createdAt: new Date(p.createdAt),
  updatedAt: new Date(p.updatedAt),
}));

export async function GET(request: NextRequest) {
  await delay(500);

  try {
    const searchParams = request.nextUrl.searchParams;

    // Parse pagination
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');

    // Parse sorting
    const sortField = searchParams.get('sortField');
    const sortOrder = searchParams.get('sortOrder') as 'asc' | 'desc' | null;

    // Parse filters
    const statusParam = searchParams.get('status');
    const priorityParam = searchParams.get('priority');
    const managerId = searchParams.get('managerId');
    const search = searchParams.get('search');

    let filtered = [...projects];

    // Apply filters
    if (statusParam) {
      const statuses = statusParam.split(',');
      filtered = filtered.filter(p => statuses.includes(p.status));
    }

    if (priorityParam) {
      const priorities = priorityParam.split(',');
      filtered = filtered.filter(p => priorities.includes(p.priority));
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

    // Apply sorting
    if (sortField && sortOrder) {
      filtered.sort((a, b) => {
        const aVal = a[sortField as keyof Project];
        const bVal = b[sortField as keyof Project];

        if (aVal instanceof Date && bVal instanceof Date) {
          return sortOrder === 'asc' ? aVal.getTime() - bVal.getTime() : bVal.getTime() - aVal.getTime();
        }

        if (aVal === undefined && bVal === undefined) return 0;
        if (aVal === undefined) return 1;
        if (bVal === undefined) return -1;

        const comparison = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
        return sortOrder === 'asc' ? comparison : -comparison;
      });
    }

    // Apply pagination
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const paginated = filtered.slice(start, end);

    return NextResponse.json({
      data: paginated,
      pagination: {
        page,
        pageSize,
        total: filtered.length,
        totalPages: Math.ceil(filtered.length / pageSize),
      },
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  await delay(600);

  try {
    const data: ProjectFormData = await request.json();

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
    return NextResponse.json(newProject, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
