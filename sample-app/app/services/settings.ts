import { Settings, UserProfile, AppPreferences, NotificationPreferences } from '@/types/settings';

// Simulate API delay with randomization
// Generates a random delay around the target median (±40% variation)
const delay = (medianMs: number) => {
  const variance = 0.4; // 40% variance
  const min = medianMs * (1 - variance);
  const max = medianMs * (1 + variance);
  const randomDelay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, randomDelay));
};

// In-memory settings storage
let settingsStore: Settings = {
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

export async function getSettings(): Promise<Settings> {
  await delay(400);

  // Try to load from localStorage if available
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('app-settings');
    if (stored) {
      try {
        settingsStore = JSON.parse(stored);
      } catch (error) {
        console.error('Error parsing stored settings:', error);
      }
    }
  }

  return settingsStore;
}

export async function updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
  await delay(500);

  settingsStore.profile = {
    ...settingsStore.profile,
    ...profile,
  };

  // Save to localStorage
  if (typeof window !== 'undefined') {
    localStorage.setItem('app-settings', JSON.stringify(settingsStore));
  }

  return settingsStore.profile;
}

export async function updatePreferences(preferences: Partial<AppPreferences>): Promise<AppPreferences> {
  await delay(500);

  settingsStore.preferences = {
    ...settingsStore.preferences,
    ...preferences,
  };

  // Save to localStorage
  if (typeof window !== 'undefined') {
    localStorage.setItem('app-settings', JSON.stringify(settingsStore));
  }

  return settingsStore.preferences;
}

export async function updateNotificationPreferences(
  notifications: Partial<NotificationPreferences>
): Promise<NotificationPreferences> {
  await delay(500);

  settingsStore.notifications = {
    ...settingsStore.notifications,
    ...notifications,
    email: {
      ...settingsStore.notifications.email,
      ...notifications.email,
    },
    inApp: {
      ...settingsStore.notifications.inApp,
      ...notifications.inApp,
    },
    digest: {
      ...settingsStore.notifications.digest,
      ...notifications.digest,
    },
  };

  // Save to localStorage
  if (typeof window !== 'undefined') {
    localStorage.setItem('app-settings', JSON.stringify(settingsStore));
  }

  return settingsStore.notifications;
}
