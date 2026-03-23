import { ReactNode } from 'react';
import { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  subtitle?: string;
  color?: 'red' | 'amber' | 'green' | 'teal' | 'blue' | 'indigo';
  children?: ReactNode;
}

const colorMap = {
  red: 'text-status-critical',
  amber: 'text-status-high',
  green: 'text-status-low',
  teal: 'text-primary',
  blue: 'text-blue-400',
  indigo: 'text-indigo-400',
};

const bgMap = {
  red: 'bg-red-500/10',
  amber: 'bg-amber-500/10',
  green: 'bg-green-500/10',
  teal: 'bg-primary/10',
  blue: 'bg-blue-500/10',
  indigo: 'bg-indigo-500/10',
};

const StatCard = ({ title, value, icon: Icon, subtitle, color = 'teal' }: StatCardProps) => {
  return (
    <Card className="p-4 border-border">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
          <p className={cn('text-2xl font-bold', colorMap[color])}>{value}</p>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        <div className={cn('p-2 rounded-lg', bgMap[color])}>
          <Icon className={cn('h-5 w-5', colorMap[color])} />
        </div>
      </div>
    </Card>
  );
};

export default StatCard;
