import { User, AuthSession, UserRole } from '@/types/user';
import { mockUsers } from './mock-data/users';

// Simulate API delay with randomization
// Generates a random delay around the target median (±40% variation)
const delay = (medianMs: number) => {
  const variance = 0.4; // 40% variance
  const min = medianMs * (1 - variance);
  const max = medianMs * (1 + variance);
  const randomDelay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, randomDelay));
};

// In-memory session storage
let currentSession: AuthSession | null = null;

export async function login(email: string, password: string): Promise<AuthSession> {
  await delay(800); // Simulate network delay

  // Find user by email
  const user = mockUsers.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user || password !== 'password123') {
    throw new Error('Invalid email or password');
  }

  // Update last login
  user.lastLogin = new Date();

  // Create session
  const session: AuthSession = {
    user,
    token: `mock-token-${Date.now()}`,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
  };

  currentSession = session;

  // Store in localStorage
  if (typeof window !== 'undefined') {
    localStorage.setItem('auth-session', JSON.stringify({
      ...session,
      user: {
        ...session.user,
        createdAt: session.user.createdAt.toISOString(),
        lastLogin: session.user.lastLogin?.toISOString(),
      },
      expiresAt: session.expiresAt.toISOString(),
    }));
  }

  return session;
}

export async function logout(): Promise<void> {
  await delay(300);
  currentSession = null;
  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth-session');
  }
}

export async function getCurrentSession(): Promise<AuthSession | null> {
  await delay(200);

  if (currentSession) {
    return currentSession;
  }

  // Try to restore from localStorage
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('auth-session');
    if (stored) {
      try {
        const session = JSON.parse(stored);
        // Convert ISO strings back to Date objects
        session.user.createdAt = new Date(session.user.createdAt);
        if (session.user.lastLogin) {
          session.user.lastLogin = new Date(session.user.lastLogin);
        }
        session.expiresAt = new Date(session.expiresAt);

        // Check if expired
        if (session.expiresAt > new Date()) {
          currentSession = session;
          return session;
        }
        localStorage.removeItem('auth-session');
      } catch (error) {
        console.error('Error parsing stored session:', error);
        localStorage.removeItem('auth-session');
      }
    }
  }

  return null;
}

export async function checkPermission(requiredRole: UserRole): Promise<boolean> {
  const session = await getCurrentSession();
  if (!session) return false;

  const roleHierarchy: Record<UserRole, number> = {
    'user': 1,
    'manager': 2,
    'admin': 3,
  };

  return roleHierarchy[session.user.role] >= roleHierarchy[requiredRole];
}

export async function updateProfile(updates: Partial<User>): Promise<User> {
  await delay(600);

  const session = await getCurrentSession();
  if (!session) {
    throw new Error('Not authenticated');
  }

  // Update user in mock data
  const userIndex = mockUsers.findIndex(u => u.id === session.user.id);
  if (userIndex !== -1) {
    mockUsers[userIndex] = { ...mockUsers[userIndex], ...updates };
    session.user = mockUsers[userIndex];

    // Update session in localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth-session', JSON.stringify({
        ...session,
        user: {
          ...session.user,
          createdAt: session.user.createdAt.toISOString(),
          lastLogin: session.user.lastLogin?.toISOString(),
        },
        expiresAt: session.expiresAt.toISOString(),
      }));
    }

    currentSession = session;
  }

  return session.user;
}
