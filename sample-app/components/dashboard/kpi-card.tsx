import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface KPICardProps {
  title: string;
  value: number | string;
  change?: number;
  trend?: 'up' | 'down' | 'neutral';
  icon?: React.ReactNode;
}

export function KPICard({ title, value, change, trend, icon }: KPICardProps) {
  const getTrendIcon = () => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />;
      default:
        return <Minus className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return 'text-green-500';
      case 'down':
        return 'text-red-500';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <Card className="card-hover border-0 shadow-md overflow-hidden relative">
      <div className="absolute top-0 right-0 w-32 h-32 opacity-5">
        {icon && <div className="scale-[3] translate-x-10 -translate-y-10">{icon}</div>}
      </div>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="p-2 rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold tracking-tight">{value}</div>
        {change !== undefined && (
          <div className="flex items-center gap-1 text-xs mt-2">
            <div className={cn(
              "flex items-center gap-1 px-2 py-0.5 rounded-full",
              trend === 'up' && "bg-green-500/10 text-green-600 dark:text-green-400",
              trend === 'down' && "bg-red-500/10 text-red-600 dark:text-red-400",
              trend === 'neutral' && "bg-muted text-muted-foreground"
            )}>
              {getTrendIcon()}
              <span className="font-medium">
                {change > 0 ? '+' : ''}{change}%
              </span>
            </div>
            <span className="text-muted-foreground">vs last month</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
