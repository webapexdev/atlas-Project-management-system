import { TeamMember, TeamMemberFormData } from '@/types/team';
import { PaginatedResponse, PaginationParams } from '@/types/api';

export async function getTeamMembers(
  params?: {
    pagination?: PaginationParams;
    search?: string;
  }
): Promise<PaginatedResponse<TeamMember>> {
  const searchParams = new URLSearchParams();

  if (params?.pagination) {
    searchParams.set('page', params.pagination.page.toString());
    searchParams.set('pageSize', params.pagination.pageSize.toString());
  }

  if (params?.search) {
    searchParams.set('search', params.search);
  }

  const url = '/api/team?' + searchParams.toString();
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error('Failed to fetch team members');
  }

  const data = await response.json();

  data.data = data.data.map((m: any) => ({
    ...m,
    joinedAt: new Date(m.joinedAt),
  }));

  return data;
}

export async function getTeamMemberById(id: string): Promise<TeamMember | null> {
  const response = await fetch('/api/team/' + id);

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error('Failed to fetch team member');
  }

  const member = await response.json();

  return {
    ...member,
    joinedAt: new Date(member.joinedAt),
  };
}

export async function createTeamMember(data: TeamMemberFormData): Promise<TeamMember> {
  const response = await fetch('/api/team', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to create team member');
  }

  const member = await response.json();

  return {
    ...member,
    joinedAt: new Date(member.joinedAt),
  };
}

export async function updateTeamMember(id: string, data: Partial<TeamMemberFormData>): Promise<TeamMember> {
  const response = await fetch('/api/team/' + id, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error('Failed to update team member');
  }

  const member = await response.json();

  return {
    ...member,
    joinedAt: new Date(member.joinedAt),
  };
}

export async function deleteTeamMember(id: string): Promise<void> {
  const response = await fetch('/api/team/' + id, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Failed to delete team member');
  }
}
