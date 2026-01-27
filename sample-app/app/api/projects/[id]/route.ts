import { NextRequest, NextResponse } from 'next/server';
import { ProjectFormData } from '@/types/project';
import { mockUsers } from '@/app/services/mock-data/users';

// Simulate API delay with randomization
const delay = (medianMs: number) => {
  const variance = 0.4;
  const min = medianMs * (1 - variance);
  const max = medianMs * (1 + variance);
  const randomDelay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, randomDelay));
};

// Import the projects store from the main route
async function getProjectsStore() {
  const projectsRoute = await import('../route');
  return projectsRoute;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await delay(300);

  try {
    const { id } = await params;
    const projectsModule = await getProjectsStore();
    const projects = (projectsModule as any).projects;

    const project = projects.find((p: any) => p.id === id);

    if (!project) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(project, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await delay(600);

  try {
    const { id } = await params;
    const data: Partial<ProjectFormData> = await request.json();
    const projectsModule = await getProjectsStore();
    const projects = (projectsModule as any).projects;

    const index = projects.findIndex((p: any) => p.id === id);
    if (index === -1) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      );
    }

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

    return NextResponse.json(projects[index], { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await delay(400);

  try {
    const { id } = await params;
    const projectsModule = await getProjectsStore();
    const projects = (projectsModule as any).projects;

    const initialLength = projects.length;
    const filtered = projects.filter((p: any) => p.id !== id);

    if (filtered.length === initialLength) {
      return NextResponse.json(
        { error: 'Project not found' },
        { status: 404 }
      );
    }

    // Update the projects array
    projects.length = 0;
    projects.push(...filtered);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
