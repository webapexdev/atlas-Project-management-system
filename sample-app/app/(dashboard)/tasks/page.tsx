'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getTasks } from '@/app/services/tasks';
import { Task, TaskFilters } from '@/types/task';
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
import { TaskStatusBadge } from '@/components/tasks/task-status-badge';
import { TaskPriorityBadge } from '@/components/tasks/task-priority-badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Plus, Search, X } from 'lucide-react';
import { format } from 'date-fns';
import { TASK_STATUSES, TASK_PRIORITIES } from '@/lib/constants';

export default function TasksPage() {
  const router = useRouter();
  const [data, setData] = useState<PaginatedResponse<Task> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  const fetchTasks = async () => {
    setIsLoading(true);
    try {
      const filters: TaskFilters = {};
      if (search) filters.search = search;
      if (statusFilter !== 'all') filters.status = statusFilter as any;
      if (priorityFilter !== 'all') filters.priority = priorityFilter as any;

      const result = await getTasks({
        pagination: { page, pageSize: 20 },
        filters,
      });
      setData(result);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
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
      key: 'title',
      header: 'Task',
      render: (task: Task) => (
        <div>
          <div className="font-medium">{task.title}</div>
          <div className="text-sm text-muted-foreground">{task.projectName}</div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (task: Task) => <TaskStatusBadge status={task.status} />,
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (task: Task) => <TaskPriorityBadge priority={task.priority} />,
    },
    {
      key: 'assignee',
      header: 'Assignee',
      render: (task: Task) => {
        if (!task.assigneeName) {
          return <span className="text-muted-foreground text-sm">Unassigned</span>;
        }
        const initials = task.assigneeName
          .split(' ')
          .map((n) => n[0])
          .join('')
          .toUpperCase();
        return (
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={task.assigneeAvatar} />
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
            <span className="text-sm">{task.assigneeName}</span>
          </div>
        );
      },
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      render: (task: Task) =>
        task.dueDate ? (
          <span className="text-sm">{format(task.dueDate, 'MMM d, yyyy')}</span>
        ) : (
          <span className="text-muted-foreground text-sm">-</span>
        ),
    },
  ];

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Tasks
          </h1>
          <p className="text-muted-foreground mt-1">Manage tasks across all projects</p>
        </div>
        <Button onClick={() => router.push('/tasks/new')} className="shadow-lg hover:shadow-xl transition-shadow">
          <Plus className="mr-2 h-4 w-4" />
          New Task
        </Button>
      </div>

      <div className="flex flex-col gap-4 p-4 rounded-xl bg-card/50 backdrop-blur-sm border shadow-sm">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search tasks..."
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
              {TASK_STATUSES.map((status) => (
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
              {TASK_PRIORITIES.map((priority) => (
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
        <TableSkeleton rows={15} columns={5} />
      ) : data ? (
        <DataTable
          data={data.data}
          columns={columns}
          pagination={data.pagination}
          onPageChange={setPage}
          onRowClick={(task) => router.push(`/tasks/${task.id}`)}
        />
      ) : (
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Failed to load tasks</div>
        </div>
      )}
    </div>
  );
}
