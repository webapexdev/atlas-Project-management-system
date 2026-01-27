import { NextRequest, NextResponse } from 'next/server';
import { Settings } from '@/types/settings';

// Simulate API delay with randomization
const delay = (medianMs: number) => {
  const variance = 0.4;
  const min = medianMs * (1 - variance);
  const max = medianMs * (1 + variance);
  const randomDelay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, randomDelay));
};

// In-memory settings storage
export let settingsStore: Settings = {
  profile: {
    name: 'John Doe',
    email: 'user@example.com',
    phone: '+1 (555) 123-4567',
    department: 'Engineering',
    jobTitle: 'Software Engineer',
    bio: 'Passionate developer building great products',
  },
  preferences: {
    language: 'en',
    timezone: 'America/New_York',
    dateFormat: 'MM/DD/YYYY',
    timeFormat: '12h',
    theme: 'system',
  },
  notifications: {
    email: {
      projectUpdates: true,
      taskAssignments: true,
      deadlineReminders: true,
      teamMentions: true,
    },
    inApp: {
      projectUpdates: true,
      taskAssignments: true,
      deadlineReminders: true,
      teamMentions: true,
    },
    digest: {
      enabled: true,
      frequency: 'daily',
    },
  },
};

export async function GET(request: NextRequest) {
  await delay(400);

  try {
    return NextResponse.json(settingsStore, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
