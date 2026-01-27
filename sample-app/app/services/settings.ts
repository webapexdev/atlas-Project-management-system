import { Settings, UserProfile, AppPreferences, NotificationPreferences } from '@/types/settings';

export async function getSettings(): Promise<Settings> {
  // First try to load from localStorage if available
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('app-settings');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (error) {
        console.error('Error parsing stored settings:', error);
      }
    }
  }

  const response = await fetch('/api/settings');

  if (!response.ok) {
    throw new Error('Failed to fetch settings');
  }

  return await response.json();
}

export async function updateProfile(profile: Partial<UserProfile>): Promise<UserProfile> {
  const response = await fetch('/api/settings/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profile),
  });

  if (!response.ok) {
    throw new Error('Failed to update profile');
  }

  const updatedProfile = await response.json();

  // Update localStorage
  if (typeof window !== 'undefined') {
    const settings = await getSettings();
    settings.profile = updatedProfile;
    localStorage.setItem('app-settings', JSON.stringify(settings));
  }

  return updatedProfile;
}

export async function updatePreferences(preferences: Partial<AppPreferences>): Promise<AppPreferences> {
  const response = await fetch('/api/settings/preferences', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(preferences),
  });

  if (!response.ok) {
    throw new Error('Failed to update preferences');
  }

  const updatedPreferences = await response.json();

  // Update localStorage
  if (typeof window !== 'undefined') {
    const settings = await getSettings();
    settings.preferences = updatedPreferences;
    localStorage.setItem('app-settings', JSON.stringify(settings));
  }

  return updatedPreferences;
}

export async function updateNotificationPreferences(
  notifications: Partial<NotificationPreferences>
): Promise<NotificationPreferences> {
  const response = await fetch('/api/settings/notifications', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(notifications),
  });

  if (!response.ok) {
    throw new Error('Failed to update notification preferences');
  }

  const updatedNotifications = await response.json();

  // Update localStorage
  if (typeof window !== 'undefined') {
    const settings = await getSettings();
    settings.notifications = updatedNotifications;
    localStorage.setItem('app-settings', JSON.stringify(settings));
  }

  return updatedNotifications;
}
