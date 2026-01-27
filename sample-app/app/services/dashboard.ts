import { DashboardData } from '@/types/dashboard';

export async function getDashboardData(): Promise<DashboardData> {
  const response = await fetch('/api/dashboard');

  if (!response.ok) {
    throw new Error('Failed to fetch dashboard data');
  }

  const data = await response.json();

  // Convert date strings back to Date objects
  data.recentActivities = data.recentActivities.map((activity: any) => ({
    ...activity,
    timestamp: new Date(activity.timestamp),
  }));

  data.upcomingDeadlines = data.upcomingDeadlines.map((task: any) => ({
    ...task,
    dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
    createdAt: new Date(task.createdAt),
    updatedAt: new Date(task.updatedAt),
  }));

  return data;
}
