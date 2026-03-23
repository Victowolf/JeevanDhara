import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

const activities = [
  { time: '14:32', text: 'CRITICAL alert generated — Cholera cluster, Gadag Sector 4', color: 'bg-red-500' },
  { time: '14:28', text: 'ASHA worker dispatched to Koppal Sector 2', color: 'bg-blue-500' },
  { time: '14:25', text: 'Water test result: FAIL — Bijapur Zone 3, Arsenic 0.08 mg/L', color: 'bg-red-500' },
  { time: '14:20', text: 'Doctor validated alert OB-2024-004 — confirmed', color: 'bg-green-500' },
  { time: '14:18', text: 'Resource deployed: 200 ORS packets → Gadag', color: 'bg-amber-500' },
  { time: '14:15', text: 'Satellite data received — Sentinel-2, Northern Karnataka', color: 'bg-indigo-500' },
  { time: '14:12', text: 'Citizen report: contaminated well — Ballari Sector 9', color: 'bg-amber-500' },
  { time: '14:08', text: 'AI recalibration completed — pH weight adjusted', color: 'bg-primary' },
  { time: '14:05', text: 'Alert generated — Diarrhea cluster, Vijayapura', color: 'bg-amber-500' },
  { time: '14:02', text: 'ASHA worker check-in — Raichur Block 5, 29 active', color: 'bg-blue-500' },
  { time: '13:58', text: 'Water test result: PASS — Mysuru Zone 1', color: 'bg-green-500' },
  { time: '13:55', text: 'Resource deployed: 50 Arsenic kits → Bijapur', color: 'bg-amber-500' },
  { time: '13:50', text: 'Doctor validated alert OB-2024-007 — confirmed', color: 'bg-green-500' },
  { time: '13:47', text: 'Satellite data received — RISAT-1, Gadag-Bijapur', color: 'bg-indigo-500' },
  { time: '13:44', text: 'Citizen report: skin disease cases — Haveri', color: 'bg-amber-500' },
  { time: '13:40', text: 'Alert generated — Lead contamination, Bagalkot', color: 'bg-red-500' },
  { time: '13:37', text: 'ASHA deployment confirmed — 8 workers to Koppal', color: 'bg-blue-500' },
  { time: '13:33', text: 'Water test batch completed — Dharwad, 45 tests', color: 'bg-green-500' },
  { time: '13:30', text: 'AI model confidence update — OB-2024-001 at 94%', color: 'bg-primary' },
  { time: '13:25', text: 'Ambulance dispatched — Ballari Sector 9', color: 'bg-red-500' },
];

const ActivityFeed = () => {
  return (
    <Card className="p-4 border-border">
      <div className="flex items-center gap-2 mb-3">
        <h3 className="text-sm font-semibold text-foreground">Live Activity Feed</h3>
        <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
      </div>
      <ScrollArea className="h-[200px]">
        <div className="space-y-2">
          {activities.map((a, i) => (
            <div key={i} className="flex items-start gap-2">
              <div className={cn('h-1.5 w-1.5 rounded-full mt-1.5 shrink-0', a.color)} />
              <div className="flex-1 min-w-0">
                <p className="text-xs text-foreground leading-tight">{a.text}</p>
              </div>
              <span className="text-[10px] text-muted-foreground font-mono shrink-0">{a.time}</span>
            </div>
          ))}
        </div>
      </ScrollArea>
    </Card>
  );
};

export default ActivityFeed;
