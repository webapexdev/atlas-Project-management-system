'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getProjects } from '@/app/services/projects';
import { Project, ProjectFilters } from '@/types/project';
import { PaginatedResponse } from '@/types/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DataTable } from '@/components/shared/data-table';
import { TableSkeleton } from '@/components/shared/table-skeleton';
import { ProjectStatusBadge } from '@/components/projects/project-status-badge';
import { Plus, Search, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { PROJECT_STATUSES, PROJECT_PRIORITIES } from '@/lib/constants';

export default function ProjectsPage() {
  const router = useRouter();
  const [data, setData] = useState<PaginatedResponse<Project> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  const fetchProjects = async () => {
    setIsLoading(true);
    try {
      const filters: ProjectFilters = {};
      if (search) filters.search = search;
      if (statusFilter !== 'all') filters.status = statusFilter as any;
      if (priorityFilter !== 'all') filters.priority = priorityFilter as any;

      const result = await getProjects({
        pagination: { page, pageSize: 10 },
        filters,
      });
      setData(result);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [page, search, statusFilter, priorityFilter]);

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setPage(1);
  };

  const hasActiveFilters = search || statusFilter !== 'all' || priorityFilter !== 'all';

  const columns = [
    {
      key: 'name',
      header: 'Name',
      render: (project: Project) => (
        <div>
          <div className="font-medium">{project.name}</div>
          <div className="text-sm text-muted-foreground line-clamp-1">
            {project.description}
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (project: Project) => <ProjectStatusBadge status={project.status} />,
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (project: Project) => (
        <Badge
          variant={
            project.priority === 'critical' || project.priority === 'high'
              ? 'destructive'
              : 'outline'
          }
          className="capitalize"
        >
          {project.priority}
        </Badge>
      ),
    },
    {
      key: 'manager',
      header: 'Manager',
      render: (project: Project) => project.managerName,
    },
    {
      key: 'progress',
      header: 'Progress',
      render: (project: Project) => (
        <div className="flex items-center gap-2">
          <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary"
              style={{ width: `${project.progress}%` }}
            />
          </div>
          <span className="text-sm text-muted-foreground">{project.progress}%</span>
        </div>
      ),
    },
    {
      key: 'startDate',
      header: 'Start Date',
      render: (project: Project) => format(project.startDate, 'MMM d, yyyy'),
    },
  ];

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Projects
          </h1>
          <p className="text-muted-foreground mt-1">Manage your projects and track progress</p>
        </div>
        <Button onClick={() => router.push('/projects/new')} className="shadow-lg hover:shadow-xl transition-shadow">
          <Plus className="mr-2 h-4 w-4" />
          New Project
        </Button>
      </div>

      <div className="flex flex-col gap-4 p-4 rounded-xl bg-card/50 backdrop-blur-sm border shadow-sm">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9 border-0 bg-background/60 focus-visible:ring-1"
            />
          </div>

          <Select
            value={statusFilter}
            onValueChange={(value) => {
              setStatusFilter(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[180px] border-0 bg-background/60">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {PROJECT_STATUSES.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={priorityFilter}
            onValueChange={(value) => {
              setPriorityFilter(value);
              setPage(1);
            }}
          >
            <SelectTrigger className="w-[180px] border-0 bg-background/60">
              <SelectValue placeholder="Filter by priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              {PROJECT_PRIORITIES.map((priority) => (
                <SelectItem key={priority.value} value={priority.value}>
                  {priority.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="hover:bg-destructive/10 hover:text-destructive">
              <X className="mr-2 h-4 w-4" />
              Clear Filters
            </Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={10} columns={6} />
      ) : data ? (
        <DataTable
          data={data.data}
          columns={columns}
          pagination={data.pagination}
          onPageChange={setPage}
          onRowClick={(project) => router.push(`/projects/${project.id}`)}
        />
      ) : (
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Failed to load projects</div>
        </div>
      )}
    </div>
  );
}
