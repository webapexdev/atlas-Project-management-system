import { Badge } from '@/components/ui/badge';
import { ProjectStatus } from '@/types/project';

interface ProjectStatusBadgeProps {
  status: ProjectStatus;
}

export function ProjectStatusBadge({ status }: ProjectStatusBadgeProps) {
  const getVariant = (status: ProjectStatus) => {
    switch (status) {
      case 'completed':
        return 'default';
      case 'in-progress':
        return 'default';
      case 'planning':
        return 'secondary';
      case 'on-hold':
        return 'outline';
      case 'cancelled':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getLabel = (status: ProjectStatus) => {
    return status
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  return (
    <Badge variant={getVariant(status)} className="capitalize">
      {getLabel(status)}
    </Badge>
  );
}
