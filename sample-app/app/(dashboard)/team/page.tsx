'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/auth-context';
import { getTeamMembers } from '@/app/services/team';
import { TeamMember } from '@/types/team';
import { PaginatedResponse } from '@/types/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DataTable } from '@/components/shared/data-table';
import { TableSkeleton } from '@/components/shared/table-skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Plus, Search, ShieldAlert } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function TeamPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [data, setData] = useState<PaginatedResponse<TeamMember> | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Check access
  const hasAccess = user?.role === 'manager' || user?.role === 'admin';

  useEffect(() => {
    if (!hasAccess) {
      setIsLoading(false);
      return;
    }

    const fetchTeamMembers = async () => {
      setIsLoading(true);
      try {
        const result = await getTeamMembers({
          pagination: { page, pageSize: 20 },
          search,
        });
        setData(result);
      } catch (error) {
        console.error('Error fetching team members:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTeamMembers();
  }, [page, search, hasAccess]);

  if (!hasAccess) {
    return (
      <div className="flex items-center justify-center h-96">
        <Card className="max-w-md">
          <CardHeader>
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-destructive" />
              <CardTitle>Access Denied</CardTitle>
            </div>
            <CardDescription>
              You need Manager or Admin privileges to access the Team page.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const columns = [
    {
      key: 'name',
      header: 'Member',
      render: (member: TeamMember) => {
        const initials = member.name
          .split(' ')
          .map((n) => n[0])
          .join('')
          .toUpperCase();
        return (
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarImage src={member.avatar} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium">{member.name}</div>
              <div className="text-sm text-muted-foreground">{member.email}</div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'role',
      header: 'Role',
      render: (member: TeamMember) => (
        <Badge variant="outline" className="capitalize">
          {member.role}
        </Badge>
      ),
    },
    {
      key: 'department',
      header: 'Department',
    },
    {
      key: 'status',
      header: 'Status',
      render: (member: TeamMember) => (
        <Badge
          variant={member.status === 'active' ? 'default' : 'secondary'}
          className="capitalize"
        >
          {member.status}
        </Badge>
      ),
    },
    {
      key: 'projects',
      header: 'Projects',
      render: (member: TeamMember) => member.projectIds.length,
    },
  ];

  return (
    <div className="space-y-6 animate-slide-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            Team
          </h1>
          <p className="text-muted-foreground mt-1">Manage your team members</p>
        </div>
        <Button onClick={() => router.push('/team/new')} className="shadow-lg hover:shadow-xl transition-shadow">
          <Plus className="mr-2 h-4 w-4" />
          Add Member
        </Button>
      </div>

      <div className="flex items-center gap-4 p-4 rounded-xl bg-card/50 backdrop-blur-sm border shadow-sm">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search team members..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9 border-0 bg-background/60 focus-visible:ring-1"
          />
        </div>
      </div>

      {isLoading ? (
        <TableSkeleton rows={10} columns={5} />
      ) : data ? (
        <DataTable
          data={data.data}
          columns={columns}
          pagination={data.pagination}
          onPageChange={setPage}
          onRowClick={(member) => router.push(`/team/${member.id}`)}
        />
      ) : (
        <div className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Failed to load team members</div>
        </div>
      )}
    </div>
  );
}
