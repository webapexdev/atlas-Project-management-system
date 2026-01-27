import { NextRequest, NextResponse } from 'next/server';
import { TeamMemberFormData } from '@/types/team';

// Simulate API delay with randomization
const delay = (medianMs: number) => {
  const variance = 0.4;
  const min = medianMs * (1 - variance);
  const max = medianMs * (1 + variance);
  const randomDelay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, randomDelay));
};

async function getTeamStore() {
  const teamRoute = await import('../route');
  return teamRoute;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await delay(300);

  try {
    const { id } = await params;
    const teamModule = await getTeamStore();
    const teamMembers = teamModule.teamMembers;

    const member = teamMembers.find((m: any) => m.id === id);

    if (!member) {
      return NextResponse.json(
        { error: 'Team member not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(member, { status: 200 });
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
    const data: Partial<TeamMemberFormData> = await request.json();
    const teamModule = await getTeamStore();
    const teamMembers = teamModule.teamMembers;

    const index = teamMembers.findIndex((m: any) => m.id === id);
    if (index === -1) {
      return NextResponse.json(
        { error: 'Team member not found' },
        { status: 404 }
      );
    }

    teamMembers[index] = {
      ...teamMembers[index],
      ...data,
    };

    return NextResponse.json(teamMembers[index], { status: 200 });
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
    const teamModule = await getTeamStore();
    const teamMembers = teamModule.teamMembers;

    const initialLength = teamMembers.length;
    const filtered = teamMembers.filter((m: any) => m.id !== id);

    if (filtered.length === initialLength) {
      return NextResponse.json(
        { error: 'Team member not found' },
        { status: 404 }
      );
    }

    // Update the teamMembers array
    teamMembers.length = 0;
    teamMembers.push(...filtered);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
