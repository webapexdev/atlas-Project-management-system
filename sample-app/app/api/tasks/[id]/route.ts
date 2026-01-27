import { NextRequest, NextResponse } from 'next/server';
import { TaskFormData } from '@/types/task';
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

async function getTasksStore() {
  const tasksRoute = await import('../route');
  return tasksRoute;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await delay(300);

  try {
    const { id } = await params;
    const tasksModule = await getTasksStore();
    const tasks = tasksModule.tasks;

    const task = tasks.find((t: any) => t.id === id);

    if (!task) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(task, { status: 200 });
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
    const data: Partial<TaskFormData> = await request.json();
    const tasksModule = await getTasksStore();
    const tasks = tasksModule.tasks;

    const index = tasks.findIndex((t: any) => t.id === id);
    if (index === -1) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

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

    return NextResponse.json(tasks[index], { status: 200 });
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
    const tasksModule = await getTasksStore();
    const tasks = tasksModule.tasks;

    const initialLength = tasks.length;
    const filtered = tasks.filter((t: any) => t.id !== id);

    if (filtered.length === initialLength) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      );
    }

    // Update the tasks array
    tasks.length = 0;
    tasks.push(...filtered);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
