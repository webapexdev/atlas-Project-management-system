import { ActivityItem } from '@/types/dashboard';

export const mockActivities: ActivityItem[] = [
  {
    id: 'activity-1',
    type: 'task',
    action: 'completed',
    description: 'Completed task "Design new homepage layout"',
    userId: 'user-6',
    userName: 'Alex Thompson',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    timestamp: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
    metadata: {
      taskId: 'task-1',
      taskTitle: 'Design new homepage layout',
      projectId: 'proj-1',
    },
  },
  {
    id: 'activity-2',
    type: 'project',
    action: 'updated',
    description: 'Updated project status to "In Progress"',
    userId: 'user-2',
    userName: 'Michael Rodriguez',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
    timestamp: new Date(Date.now() - 1000 * 60 * 45), // 45 minutes ago
    metadata: {
      projectId: 'proj-1',
      projectName: 'Customer Portal Redesign',
    },
  },
  {
    id: 'activity-3',
    type: 'task',
    action: 'created',
    description: 'Created new task "Implement Redis caching"',
    userId: 'user-2',
    userName: 'Michael Rodriguez',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
    timestamp: new Date(Date.now() - 1000 * 60 * 90), // 1.5 hours ago
    metadata: {
      taskId: 'task-22',
      taskTitle: 'Implement Redis caching',
      projectId: 'proj-10',
    },
  },
  {
    id: 'activity-4',
    type: 'task',
    action: 'commented',
    description: 'Commented on "Push notifications integration"',
    userId: 'user-3',
    userName: 'Emily Watson',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
    timestamp: new Date(Date.now() - 1000 * 60 * 120), // 2 hours ago
    metadata: {
      taskId: 'task-10',
      taskTitle: 'Push notifications integration',
    },
  },
  {
    id: 'activity-5',
    type: 'team',
    action: 'joined',
    description: 'Joined project "Mobile App Development"',
    userId: 'user-10',
    userName: 'Robert Johnson',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Robert',
    timestamp: new Date(Date.now() - 1000 * 60 * 180), // 3 hours ago
    metadata: {
      projectId: 'proj-2',
      projectName: 'Mobile App Development',
    },
  },
  {
    id: 'activity-6',
    type: 'task',
    action: 'completed',
    description: 'Completed task "Email notification service"',
    userId: 'user-5',
    userName: 'Jessica Martinez',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jessica',
    timestamp: new Date(Date.now() - 1000 * 60 * 240), // 4 hours ago
    metadata: {
      taskId: 'task-30',
      taskTitle: 'Email notification service',
      projectId: 'proj-12',
    },
  },
  {
    id: 'activity-7',
    type: 'project',
    action: 'created',
    description: 'Created new project "Search Engine Enhancement"',
    userId: 'user-2',
    userName: 'Michael Rodriguez',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
    timestamp: new Date(Date.now() - 1000 * 60 * 300), // 5 hours ago
    metadata: {
      projectId: 'proj-13',
      projectName: 'Search Engine Enhancement',
    },
  },
  {
    id: 'activity-8',
    type: 'task',
    action: 'assigned',
    description: 'Assigned task "GraphQL schema design" to Jessica Martinez',
    userId: 'user-2',
    userName: 'Michael Rodriguez',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
    timestamp: new Date(Date.now() - 1000 * 60 * 360), // 6 hours ago
    metadata: {
      taskId: 'task-11',
      taskTitle: 'GraphQL schema design',
      assigneeId: 'user-5',
      assigneeName: 'Jessica Martinez',
    },
  },
  {
    id: 'activity-9',
    type: 'task',
    action: 'completed',
    description: 'Completed task "Real-time data pipeline"',
    userId: 'user-5',
    userName: 'Jessica Martinez',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jessica',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 12), // 12 hours ago
    metadata: {
      taskId: 'task-16',
      taskTitle: 'Real-time data pipeline',
      projectId: 'proj-5',
    },
  },
  {
    id: 'activity-10',
    type: 'project',
    action: 'completed',
    description: 'Project "Payment Gateway Integration" marked as completed',
    userId: 'user-3',
    userName: 'Emily Watson',
    userAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    metadata: {
      projectId: 'proj-7',
      projectName: 'Payment Gateway Integration',
    },
  },
];
