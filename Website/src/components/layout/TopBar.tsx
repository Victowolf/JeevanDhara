import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import LiveAlertTicker from '@/components/command/LiveAlertTicker';

const pageTitles: Record<string, string> = {
  '/': 'Command Center',
  '/outbreaks': 'Outbreak Management',
  '/water': 'Water Quality Intelligence',
  '/resources': 'Resource Operations Center',
  '/ai-engine': 'AI Engine Control',
  '/reports': 'Reports & Exports',
};

const TopBar = () => {
  const location = useLocation();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-14 border-b border-border flex items-center px-4 gap-4 bg-card">
      <h1 className="text-sm font-semibold text-foreground whitespace-nowrap">
        {pageTitles[location.pathname] || 'Dashboard'}
      </h1>

      <div className="flex-1 overflow-hidden mx-4">
        <LiveAlertTicker />
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <span className="text-xs font-mono text-muted-foreground">
          {time.toLocaleTimeString('en-IN', { hour12: false })}
        </span>
        <div className="relative">
          <Bell className="h-4 w-4 text-muted-foreground" />
          <Badge className="absolute -top-2 -right-2 h-4 min-w-4 px-1 text-[9px] bg-status-critical text-status-critical-foreground border-0">
            12
          </Badge>
        </div>
        <Avatar className="h-7 w-7">
          <AvatarFallback className="text-xs bg-primary text-primary-foreground">SA</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
};

export default TopBar;
