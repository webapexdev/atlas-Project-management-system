import { TeamMember, TeamMemberFormData } from '@/types/team';
import { PaginatedResponse, PaginationParams } from '@/types/api';
import { mockTeamMembers } from './mock-data/team';
import { mockUsers } from './mock-data/users';

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// In-memory store
let teamMembers: TeamMember[] = [...mockTeamMembers].map(m => ({
  ...m,
  joinedAt: new Date(m.joinedAt),
}));

export async function getTeamMembers(
  params?: {
    pagination?: PaginationParams;
    search?: string;
  }
): Promise<PaginatedResponse<TeamMember>> {
  await delay(500);

  let filtered = [...teamMembers];

  // Apply search
  if (params?.search) {
    const searchLower = params.search.toLowerCase();
    filtered = filtered.filter(m =>
      m.name.toLowerCase().includes(searchLower) ||
      m.email.toLowerCase().includes(searchLower) ||
      m.department.toLowerCase().includes(searchLower) ||
      m.role.toLowerCase().includes(searchLower)
    );
  }

  // Apply pagination
  const page = params?.pagination?.page || 1;
  const pageSize = params?.pagination?.pageSize || 20;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const paginated = filtered.slice(start, end);

  return {
    data: paginated,
    pagination: {
      page,
      pageSize,
      total: filtered.length,
      totalPages: Math.ceil(filtered.length / pageSize),
    },
  };
}

export async function getTeamMemberById(id: string): Promise<TeamMember | null> {
  await delay(300);
  return teamMembers.find(m => m.id === id) || null;
}

export async function createTeamMember(data: TeamMemberFormData): Promise<TeamMember> {
  await delay(600);

  const user = mockUsers.find(u => u.id === data.userId);
  if (!user) throw new Error('User not found');

  const newMember: TeamMember = {
    ...data,
    id: `team-${Date.now()}`,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
    projectIds: [],
    joinedAt: new Date(),
  };

  teamMembers.unshift(newMember);
  return newMember;
}

export async function updateTeamMember(id: string, data: Partial<TeamMemberFormData>): Promise<TeamMember> {
  await delay(600);

  const index = teamMembers.findIndex(m => m.id === id);
  if (index === -1) throw new Error('Team member not found');

  teamMembers[index] = {
    ...teamMembers[index],
    ...data,
  };

  return teamMembers[index];
}

export async function deleteTeamMember(id: string): Promise<void> {
  await delay(400);
  teamMembers = teamMembers.filter(m => m.id !== id);
}
