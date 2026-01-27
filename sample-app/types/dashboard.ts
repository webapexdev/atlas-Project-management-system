import { Task } from './task';

export interface KPIMetric {
  label: string;
  value: number;
  change?: number; // percentage change
  trend?: 'up' | 'down' | 'neutral';
  icon?: string;
}

export interface DashboardStats {
  totalProjects: KPIMetric;
  activeTasks: KPIMetric;
  teamMembers: KPIMetric;
  completionRate: KPIMetric;
}

export interface ProjectStatusDistribution {
  status: string;
  count: number;
  percentage: number;
}

export interface TaskPriorityDistribution {
  priority: string;
  count: number;
}

export interface ActivityItem {
  id: string;
  type: 'project' | 'task' | 'team' | 'comment';
  action: string;
  description: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  timestamp: Date;
  metadata?: Record<string, unknown>;
}

export interface DashboardData {
  stats: DashboardStats;
  projectStatusDistribution: ProjectStatusDistribution[];
  taskPriorityDistribution: TaskPriorityDistribution[];
  recentActivities: ActivityItem[];
  upcomingDeadlines: Task[];
}
