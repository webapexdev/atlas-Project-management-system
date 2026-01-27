import { NextRequest, NextResponse } from 'next/server';

// Simulate API delay with randomization
const delay = (medianMs: number) => {
  const variance = 0.4;
  const min = medianMs * (1 - variance);
  const max = medianMs * (1 + variance);
  const randomDelay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, randomDelay));
};

export async function GET(request: NextRequest) {
  await delay(300);

  try {
    const projectsRoute = await import('../route');
    const projects = (projectsRoute as any).projects;

    const total = projects.length;
    const byStatus = projects.reduce((acc: any, project: any) => {
      acc[project.status] = (acc[project.status] || 0) + 1;
      return acc;
    }, {});

    const byPriority = projects.reduce((acc: any, project: any) => {
      acc[project.priority] = (acc[project.priority] || 0) + 1;
      return acc;
    }, {});

    return NextResponse.json({
      total,
      byStatus,
      byPriority,
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
