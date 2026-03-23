import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { RiskLevel, OutbreakStatus, ParameterStatus } from '@/types';

interface StatusBadgeProps {
  status: RiskLevel | OutbreakStatus | ParameterStatus | string;
  className?: string;
}

const statusStyles: Record<string, string> = {
  critical: 'bg-red-500/20 text-red-400 border-red-500/30',
  high: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  low: 'bg-green-500/20 text-green-400 border-green-500/30',
  safe: 'bg-teal-500/20 text-teal-400 border-teal-500/30',
  confirmed: 'bg-red-500/20 text-red-400 border-red-500/30',
  investigating: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  monitoring: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  danger: 'bg-red-500/20 text-red-400 border-red-500/30',
  warning: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  'In Transit': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  Delivered: 'bg-green-500/20 text-green-400 border-green-500/30',
  Active: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  Adequate: 'bg-green-500/20 text-green-400 border-green-500/30',
  'Low Stock': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  Critical: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  return (
    <Badge
      variant="outline"
      className={cn(
        'text-xs font-medium capitalize',
        statusStyles[status] || 'bg-muted text-muted-foreground',
        className
      )}
    >
      {status}
    </Badge>
  );
};

export default StatusBadge;
