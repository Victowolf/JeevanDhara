import { Card } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { District, RiskLevel } from '@/types';

const riskColors: Record<RiskLevel, string> = {
  critical: 'bg-red-600',
  high: 'bg-amber-500',
  medium: 'bg-yellow-400',
  low: 'bg-green-400',
  safe: 'bg-teal-400',
};

const riskTextColors: Record<RiskLevel, string> = {
  critical: 'text-white',
  high: 'text-white',
  medium: 'text-gray-900',
  low: 'text-gray-900',
  safe: 'text-gray-900',
};

const DistrictRiskGrid = ({ districts }: { districts: District[] }) => {
  return (
    <Card className="p-4 border-border">
      <h3 className="text-sm font-semibold text-foreground mb-1">District Risk Matrix — Karnataka</h3>
      <p className="text-xs text-muted-foreground mb-4">31 districts monitored in real time</p>
      <div className="grid grid-cols-6 gap-1.5">
        {districts.map((d) => (
          <Tooltip key={d.name}>
            <TooltipTrigger asChild>
              <div
                className={cn(
                  'p-2 rounded text-center cursor-default transition-opacity',
                  riskColors[d.riskLevel],
                  riskTextColors[d.riskLevel],
                  (d.riskLevel === 'critical' || d.riskLevel === 'high') && 'animate-pulse-subtle'
                )}
              >
                <span className="text-[8px] font-medium leading-tight block truncate">
                  {d.name.length > 8 ? d.name.slice(0, 7) + '…' : d.name}
                </span>
              </div>
            </TooltipTrigger>
            <TooltipContent className="bg-popover text-popover-foreground border-border">
              <div className="space-y-1">
                <p className="font-semibold text-sm">{d.name}</p>
                <p className="text-xs">Alerts: {d.activeAlerts} · Cases: {d.activeCases}</p>
                <p className="text-xs">Water Safety: {d.waterSafety}</p>
                <p className="text-xs text-muted-foreground">Updated {d.lastUpdated}</p>
              </div>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
      {/* Legend */}
      <div className="flex items-center gap-3 mt-4">
        {(['critical', 'high', 'medium', 'low', 'safe'] as RiskLevel[]).map((level) => (
          <div key={level} className="flex items-center gap-1">
            <div className={cn('h-3 w-3 rounded-sm', riskColors[level])} />
            <span className="text-[10px] text-muted-foreground capitalize">{level}</span>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default DistrictRiskGrid;
