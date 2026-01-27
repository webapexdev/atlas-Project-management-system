import { User, AuthSession, UserRole } from '@/types/user';

export async function login(email: string, password: string): Promise<AuthSession> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Login failed');
  }

  const session = await response.json();

  // Store in localStorage
  if (typeof window !== 'undefined') {
    localStorage.setItem('auth-session', JSON.stringify({
      ...session,
      user: {
        ...session.user,
        createdAt: session.user.createdAt,
        lastLogin: session.user.lastLogin,
      },
      expiresAt: session.expiresAt,
    }));
  }

  return session;
}

export async function logout(): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
  });

  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth-session');
  }
}

export async function getCurrentSession(): Promise<AuthSession | null> {
  // First check localStorage for existing session
  if (typeof window !== 'undefined') {
    const stored = localStorage.getItem('auth-session');
    if (stored) {
      try {
        const session = JSON.parse(stored);
        // Convert ISO strings back to Date objects if needed
        if (typeof session.user.createdAt === 'string') {
          session.user.createdAt = new Date(session.user.createdAt);
        }
        if (session.user.lastLogin && typeof session.user.lastLogin === 'string') {
          session.user.lastLogin = new Date(session.user.lastLogin);
        }
        if (typeof session.expiresAt === 'string') {
          session.expiresAt = new Date(session.expiresAt);
        }

        // Check if expired
        if (new Date(session.expiresAt) > new Date()) {
          return session;
        }
        localStorage.removeItem('auth-session');
      } catch (error) {
        console.error('Error parsing stored session:', error);
        localStorage.removeItem('auth-session');
      }
    }
  }

  // If no localStorage session, check API
  const response = await fetch('/api/auth/session');
  if (!response.ok) {
    return null;
  }

  const session = await response.json();
  return session;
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
  const response = await fetch('/api/auth/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to update profile');
  }

  const user = await response.json();

  // Update session in localStorage
  const session = await getCurrentSession();
  if (session && typeof window !== 'undefined') {
    session.user = user;
    localStorage.setItem('auth-session', JSON.stringify({
      ...session,
      user: {
        ...session.user,
        createdAt: session.user.createdAt,
        lastLogin: session.user.lastLogin,
      },
      expiresAt: session.expiresAt,
    }));
  }

  return user;
}
