import { NextRequest, NextResponse } from 'next/server';
import { TeamMember, TeamMemberFormData } from '@/types/team';
import { mockTeamMembers } from '@/app/services/mock-data/team';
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
export let teamMembers: TeamMember[] = [...mockTeamMembers].map(m => ({
  ...m,
  joinedAt: new Date(m.joinedAt),
}));

export async function GET(request: NextRequest) {
  await delay(500);

  try {
    const searchParams = request.nextUrl.searchParams;

    // Parse pagination
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '20');

    // Parse search
    const search = searchParams.get('search');

    let filtered = [...teamMembers];

    // Apply search
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(m =>
        m.name.toLowerCase().includes(searchLower) ||
        m.email.toLowerCase().includes(searchLower) ||
        m.department.toLowerCase().includes(searchLower) ||
        m.role.toLowerCase().includes(searchLower)
      );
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
    const data: TeamMemberFormData = await request.json();

    const user = mockUsers.find(u => u.id === data.userId);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const newMember: TeamMember = {
      ...data,
      id: `team-${Date.now()}`,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      projectIds: [],
      joinedAt: new Date(),
    };

    teamMembers.unshift(newMember);
    return NextResponse.json(newMember, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
