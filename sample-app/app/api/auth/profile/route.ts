import { NextRequest, NextResponse } from 'next/server';
import { mockUsers } from '@/app/services/mock-data/users';
import { User } from '@/types/user';

// Simulate API delay with randomization
const delay = (medianMs: number) => {
  const variance = 0.4;
  const min = medianMs * (1 - variance);
  const max = medianMs * (1 + variance);
  const randomDelay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, randomDelay));
};

export async function PUT(request: NextRequest) {
  await delay(600);

  try {
    const loginModule = await import('../login/route');
    const session = loginModule.currentSession;

    if (!session) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    const updates: Partial<User> = await request.json();

    // Update user in mock data
    const userIndex = mockUsers.findIndex(u => u.id === session.user.id);
    if (userIndex !== -1) {
      mockUsers[userIndex] = { ...mockUsers[userIndex], ...updates };
      session.user = mockUsers[userIndex];
      (loginModule as any).currentSession = session;
    }

    return NextResponse.json(session.user, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
