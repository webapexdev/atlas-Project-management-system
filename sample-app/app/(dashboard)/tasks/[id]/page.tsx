'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getTaskById, deleteTask } from '@/app/services/tasks';
import { Task } from '@/types/task';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TaskStatusBadge } from '@/components/tasks/task-status-badge';
import { TaskPriorityBadge } from '@/components/tasks/task-priority-badge';
import { DetailSkeleton } from '@/components/shared/detail-skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Edit, Trash2, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';

export default function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [taskId, setTaskId] = useState<string>('');

  useEffect(() => {
    const fetchTask = async () => {
      try {
        const resolvedParams = await params;
        setTaskId(resolvedParams.id);
        const data = await getTaskById(resolvedParams.id);
        setTask(data);
      } catch (error) {
        console.error('Error fetching task:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTask();
  }, [params]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteTask(taskId);
      toast.success('Task deleted successfully');
      router.push('/tasks');
    } catch (error) {
      toast.error('Failed to delete task');
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (!task) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-muted-foreground">Task not found</div>
      </div>
    );
  }

  const assigneeInitials = task.assigneeName
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => router.push('/tasks')}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <h1 className="text-3xl font-bold tracking-tight">{task.title}</h1>
          </div>
          <p className="text-muted-foreground">{task.description}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push(`/tasks/${task.id}/edit`)}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" disabled={isDeleting}>
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Task</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this task? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <TaskStatusBadge status={task.status} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Priority</CardTitle>
          </CardHeader>
          <CardContent>
            <TaskPriorityBadge priority={task.priority} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Assignee</CardTitle>
          </CardHeader>
          <CardContent>
            {task.assigneeName ? (
              <div className="flex items-center gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={task.assigneeAvatar} />
                  <AvatarFallback>{assigneeInitials}</AvatarFallback>
                </Avatar>
                <span>{task.assigneeName}</span>
              </div>
            ) : (
              <span className="text-muted-foreground">Unassigned</span>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Task Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-muted-foreground">Project</div>
              <div className="font-medium">{task.projectName}</div>
            </div>
            {task.dueDate && (
              <div>
                <div className="text-sm text-muted-foreground">Due Date</div>
                <div className="font-medium">{format(task.dueDate, 'MMM d, yyyy')}</div>
              </div>
            )}
            {task.estimatedHours && (
              <div>
                <div className="text-sm text-muted-foreground">Estimated Hours</div>
                <div className="font-medium">{task.estimatedHours}h</div>
              </div>
            )}
            {task.actualHours && (
              <div>
                <div className="text-sm text-muted-foreground">Actual Hours</div>
                <div className="font-medium">{task.actualHours}h</div>
              </div>
            )}
            <div>
              <div className="text-sm text-muted-foreground">Created</div>
              <div className="font-medium">{format(task.createdAt, 'MMM d, yyyy')}</div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">Updated</div>
              <div className="font-medium">{format(task.updatedAt, 'MMM d, yyyy')}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
