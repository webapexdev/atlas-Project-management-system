export type MemberRole = 'admin' | 'manager' | 'developer' | 'designer' | 'qa';
export type MemberStatus = 'active' | 'inactive' | 'on-leave';

export interface TeamMember {
  id: string;
  userId: string;
  name: string;
  email: string;
  avatar?: string;
  role: MemberRole;
  status: MemberStatus;
  department: string;
  skills: string[];
  projectIds: string[];
  joinedAt: Date;
  hourlyRate?: number;
}

export interface TeamMemberFormData {
  userId: string;
  role: MemberRole;
  status: MemberStatus;
  department: string;
  skills: string[];
  hourlyRate?: number;
}
