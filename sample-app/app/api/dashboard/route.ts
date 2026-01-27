import { NextRequest, NextResponse } from 'next/server';
import { mockProjects } from '@/app/services/mock-data/projects';
import { mockTasks } from '@/app/services/mock-data/tasks';
import { mockTeamMembers } from '@/app/services/mock-data/team';
import { mockActivities } from '@/app/services/mock-data/activities';

// Simulate API delay with randomization
const delay = (medianMs: number) => {
  const variance = 0.4;
  const min = medianMs * (1 - variance);
  const max = medianMs * (1 + variance);
  const randomDelay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, randomDelay));
};

export async function GET(request: NextRequest) {
  await delay(600);

  try {
    // Calculate KPI metrics
    const totalProjects = mockProjects.length;
    const activeProjects = mockProjects.filter(p => p.status === 'in-progress').length;
    const previousMonthProjects = Math.floor(totalProjects * 0.9);

    const activeTasks = mockTasks.filter(t =>
      t.status === 'in-progress' || t.status === 'todo' || t.status === 'blocked'
    ).length;
    const previousMonthTasks = Math.floor(activeTasks * 1.15);

    const totalTeamMembers = mockTeamMembers.length;
    const activeMembers = mockTeamMembers.filter(m => m.status === 'active').length;

    const completedTasks = mockTasks.filter(t => t.status === 'done').length;
    const completionRate = Math.round((completedTasks / mockTasks.length) * 100);
    const previousCompletionRate = completionRate - 5;

    const stats = {
      totalProjects: {
        label: 'Total Projects',
        value: totalProjects,
        change: Math.round(((totalProjects - previousMonthProjects) / previousMonthProjects) * 100),
        trend: 'up' as const,
        icon: 'FolderKanban',
      },
      activeTasks: {
        label: 'Active Tasks',
        value: activeTasks,
        change: Math.round(((activeTasks - previousMonthTasks) / previousMonthTasks) * 100),
        trend: 'down' as const,
        icon: 'CheckSquare',
      },
      teamMembers: {
        label: 'Team Members',
        value: activeMembers,
        trend: 'neutral' as const,
        icon: 'Users',
      },
      completionRate: {
        label: 'Completion Rate',
        value: completionRate,
        change: completionRate - previousCompletionRate,
        trend: 'up' as const,
        icon: 'TrendingUp',
      },
    };

    // Calculate project status distribution
    const projectStatusDistribution = Object.entries(
      mockProjects.reduce((acc, project) => {
        acc[project.status] = (acc[project.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    ).map(([status, count]) => ({
      status: status.charAt(0).toUpperCase() + status.slice(1).replace(/-/g, ' '),
      count,
      percentage: Math.round((count / totalProjects) * 100),
    }));

    // Calculate task priority distribution
    const taskPriorityDistribution = Object.entries(
      mockTasks.reduce((acc, task) => {
        acc[task.priority] = (acc[task.priority] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    ).map(([priority, count]) => ({
      priority: priority.charAt(0).toUpperCase() + priority.slice(1),
      count,
    }));

    // Get recent activities
    const recentActivities = [...mockActivities]
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10)
      .map(activity => ({
        ...activity,
        timestamp: new Date(activity.timestamp),
      }));

    // Get upcoming deadlines
    const now = new Date();
    const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const upcomingDeadlines = mockTasks
      .filter(task => {
        if (!task.dueDate) return false;
        const dueDate = new Date(task.dueDate);
        return dueDate >= now && dueDate <= sevenDaysFromNow && task.status !== 'done';
      })
      .sort((a, b) => {
        const aDate = new Date(a.dueDate!);
        const bDate = new Date(b.dueDate!);
        return aDate.getTime() - bDate.getTime();
      })
      .slice(0, 5)
      .map(task => ({
        ...task,
        dueDate: task.dueDate ? new Date(task.dueDate) : undefined,
        createdAt: new Date(task.createdAt),
        updatedAt: new Date(task.updatedAt),
      }));

    return NextResponse.json({
      stats,
      projectStatusDistribution,
      taskPriorityDistribution,
      recentActivities,
      upcomingDeadlines,
    }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
