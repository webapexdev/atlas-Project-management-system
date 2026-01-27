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
  await delay(200);

  try {
    const loginModule = await import('../login/route');
    const session = loginModule.currentSession;

    if (!session) {
      return NextResponse.json(null, { status: 200 });
    }

    // Check if expired
    if (new Date(session.expiresAt) <= new Date()) {
      (loginModule as any).currentSession = null;
      return NextResponse.json(null, { status: 200 });
    }

    return NextResponse.json(session, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
