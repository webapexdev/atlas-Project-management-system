import { NextRequest, NextResponse } from 'next/server';
import { currentSession } from '../login/route';

// Simulate API delay with randomization
const delay = (medianMs: number) => {
  const variance = 0.4;
  const min = medianMs * (1 - variance);
  const max = medianMs * (1 + variance);
  const randomDelay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, randomDelay));
};

export async function POST(request: NextRequest) {
  await delay(300);

  try {
    // Clear the session (need to import and modify the shared variable)
    // Since we can't directly modify imported variables, we'll use a workaround
    // by modifying the route.ts module's export
    const loginModule = await import('../login/route');
    (loginModule as any).currentSession = null;

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
