import { useNavigate } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Outbreak } from '@/types';

const statusBorderColors = {
  confirmed: 'border-l-red-500',
  investigating: 'border-l-amber-500',
  monitoring: 'border-l-blue-500',
};

const OutbreakSummaryCard = ({ outbreak }: { outbreak: Outbreak }) => {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate('/outbreaks')}
      className={cn(
        'border-l-4 p-3 rounded-r-md cursor-pointer transition-colors hover:bg-accent mb-2',
        statusBorderColors[outbreak.status]
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-foreground">{outbreak.disease}</p>
          <p className="text-xs text-muted-foreground">{outbreak.location}</p>
        </div>
        <Badge variant="outline" className="text-[10px] bg-secondary">{outbreak.cases} cases</Badge>
      </div>
      <div className="flex items-center gap-3 mt-2">
        <div className="flex-1">
          <Progress value={outbreak.aiConfidence} className="h-1.5" />
        </div>
        <span className="text-[10px] text-muted-foreground">{outbreak.aiConfidence}% AI</span>
        <span className="text-[10px] text-muted-foreground">Day {outbreak.dayActive}</span>
      </div>
    </div>
  );
};

const OutbreakSummaryList = ({ outbreaks }: { outbreaks: Outbreak[] }) => {
  return (
    <Card className="p-4 border-border">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-foreground">Active Outbreaks</h3>
        <Badge className="bg-status-critical text-status-critical-foreground border-0">{outbreaks.length}</Badge>
      </div>
      <ScrollArea className="h-[420px]">
        {outbreaks.map((ob) => (
          <OutbreakSummaryCard key={ob.id} outbreak={ob} />
        ))}
      </ScrollArea>
    </Card>
  );
};

export default OutbreakSummaryList;
