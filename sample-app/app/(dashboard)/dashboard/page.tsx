'use client';

import { useEffect, useState } from 'react';
import { getDashboardData } from '@/app/services/dashboard';
import { DashboardData } from '@/types/dashboard';
import { KPICard } from '@/components/dashboard/kpi-card';
import { ProjectStatusChart } from '@/components/dashboard/project-status-chart';
import { ActivityFeed } from '@/components/dashboard/activity-feed';
import { FolderKanban, CheckSquare, Users, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const dashboardData = await getDashboardData();
        setData(dashboardData);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-muted-foreground">Loading dashboard...</div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-muted-foreground">Failed to load dashboard data</div>
      </div>
    );
  }

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'urgent':
        return 'destructive';
      case 'high':
        return 'default';
      case 'medium':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Overview of your projects and team activity
          </p>
        </div>
        <div className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title={data.stats.totalProjects.label}
          value={data.stats.totalProjects.value}
          change={data.stats.totalProjects.change}
          trend={data.stats.totalProjects.trend}
          icon={<FolderKanban className="h-5 w-5" />}
        />
        <KPICard
          title={data.stats.activeTasks.label}
          value={data.stats.activeTasks.value}
          change={data.stats.activeTasks.change}
          trend={data.stats.activeTasks.trend}
          icon={<CheckSquare className="h-5 w-5" />}
        />
        <KPICard
          title={data.stats.teamMembers.label}
          value={data.stats.teamMembers.value}
          icon={<Users className="h-5 w-5" />}
        />
        <KPICard
          title={data.stats.completionRate.label}
          value={`${data.stats.completionRate.value}%`}
          change={data.stats.completionRate.change}
          trend={data.stats.completionRate.trend}
          icon={<TrendingUp className="h-5 w-5" />}
        />
      </div>

      {/* Charts and Activity */}
      <div className="grid gap-6 md:grid-cols-2">
        <ProjectStatusChart data={data.projectStatusDistribution} />

        {/* Upcoming Deadlines */}
        <Card className="shadow-md border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              Upcoming Deadlines
            </CardTitle>
            <CardDescription>Tasks due in the next 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.upcomingDeadlines.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No upcoming deadlines</p>
              ) : (
                data.upcomingDeadlines.map((task) => (
                  <div key={task.id} className="flex items-start justify-between p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer border border-transparent hover:border-border">
                    <div className="space-y-1.5 flex-1">
                      <p className="text-sm font-medium leading-none">{task.title}</p>
                      <p className="text-xs text-muted-foreground">{task.projectName}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant={getPriorityColor(task.priority)} className="text-xs">
                          {task.priority}
                        </Badge>
                        {task.dueDate && (
                          <span className="text-xs text-muted-foreground">
                            Due {formatDistanceToNow(task.dueDate, { addSuffix: true })}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <ActivityFeed activities={data.recentActivities} />
    </div>
  );
}
