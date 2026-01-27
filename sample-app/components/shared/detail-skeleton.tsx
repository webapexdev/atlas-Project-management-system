import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader } from '@/components/ui/card';

export function DetailSkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-10 w-64 bg-muted" />
          <Skeleton className="h-4 w-48 bg-muted" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-10 w-24 bg-muted" />
          <Skeleton className="h-10 w-24 bg-muted" />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="shadow-md border-0">
            <CardHeader>
              <Skeleton className="h-4 w-20 bg-muted" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-6 w-32 bg-muted" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Card */}
      <Card className="shadow-md border-0">
        <CardHeader>
          <Skeleton className="h-6 w-40 bg-muted" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-3 w-24 bg-muted" />
                <Skeleton className="h-5 w-full bg-muted" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
