import { NextRequest, NextResponse } from 'next/server';
import { Task, TaskFormData } from '@/types/task';
import { mockTasks } from '@/app/services/mock-data/tasks';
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
export let tasks: Task[] = [...mockTasks].map(t => ({
  ...t,
  dueDate: t.dueDate ? new Date(t.dueDate) : undefined,
  createdAt: new Date(t.createdAt),
  updatedAt: new Date(t.updatedAt),
}));

export async function GET(request: NextRequest) {
  await delay(500);

  try {
    const searchParams = request.nextUrl.searchParams;

    // Parse pagination
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');

    // Parse sorting
    const sortField = searchParams.get('sortField');
    const sortOrder = searchParams.get('sortOrder') as 'asc' | 'desc' | null;

    // Parse filters
    const statusParam = searchParams.get('status');
    const priorityParam = searchParams.get('priority');
    const projectId = searchParams.get('projectId');
    const assigneeId = searchParams.get('assigneeId');
    const tagsParam = searchParams.get('tags');
    const search = searchParams.get('search');

    let filtered = [...tasks];

    // Apply filters
    if (statusParam) {
      const statuses = statusParam.split(',');
      filtered = filtered.filter(t => statuses.includes(t.status));
    }

    if (priorityParam) {
      const priorities = priorityParam.split(',');
      filtered = filtered.filter(t => priorities.includes(t.priority));
    }

    if (projectId) {
      filtered = filtered.filter(t => t.projectId === projectId);
    }

    if (assigneeId) {
      filtered = filtered.filter(t => t.assigneeId === assigneeId);
    }

    if (tagsParam) {
      const tags = tagsParam.split(',');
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

    // Apply sorting
    if (sortField && sortOrder) {
      filtered.sort((a, b) => {
        const aVal = a[sortField as keyof Task];
        const bVal = b[sortField as keyof Task];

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
    const data: TaskFormData = await request.json();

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
    return NextResponse.json(newTask, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
