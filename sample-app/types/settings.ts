export interface UserProfile {
  name: string;
  email: string;
  avatar?: string;
  phone?: string;
  department?: string;
  jobTitle?: string;
  bio?: string;
}

export interface AppPreferences {
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  theme: 'light' | 'dark' | 'system';
}

export interface NotificationPreferences {
  email: {
    projectUpdates: boolean;
    taskAssignments: boolean;
    deadlineReminders: boolean;
    teamMentions: boolean;
  };
  inApp: {
    projectUpdates: boolean;
    taskAssignments: boolean;
    deadlineReminders: boolean;
    teamMentions: boolean;
  };
  digest: {
    enabled: boolean;
    frequency: 'daily' | 'weekly' | 'monthly';
  };
}

export interface Settings {
  profile: UserProfile;
  preferences: AppPreferences;
  notifications: NotificationPreferences;
}
