import { NextRequest, NextResponse } from 'next/server';
import { AppPreferences } from '@/types/settings';

// Simulate API delay with randomization
const delay = (medianMs: number) => {
  const variance = 0.4;
  const min = medianMs * (1 - variance);
  const max = medianMs * (1 + variance);
  const randomDelay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, randomDelay));
};

async function getSettingsStore() {
  const settingsRoute = await import('../route');
  return settingsRoute;
}

export async function PUT(request: NextRequest) {
  await delay(500);

  try {
    const preferences: Partial<AppPreferences> = await request.json();
    const settingsModule = await getSettingsStore();
    const settingsStore = settingsModule.settingsStore;

    settingsStore.preferences = {
      ...settingsStore.preferences,
      ...preferences,
    };

    return NextResponse.json(settingsStore.preferences, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
