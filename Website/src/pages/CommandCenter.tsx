import PageWrapper from '@/components/layout/PageWrapper';
import StatCard from '@/components/shared/StatCard';
import OutbreakSummaryList from '@/components/command/OutbreakSummaryCard';
import DistrictRiskGrid from '@/components/command/DistrictRiskGrid';
import ActivityFeed from '@/components/command/ActivityFeed';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Map, Droplets, Users, Activity, Brain } from 'lucide-react';
import { nationalStats } from '@/data/nationalStats';
import { districtRiskData } from '@/data/districtRiskData';
import { outbreakData } from '@/data/outbreakData';
import { dailyWaterQuality } from '@/data/waterQualityData';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer, Legend
} from 'recharts';

// Generate 30-day disease report data with spikes on day 12 and 22
const diseaseReportData = dailyWaterQuality.map((d) => {
  let totalReports = d.testsConducted - 500 + Math.floor(Math.random() * 40);
  let confirmed = Math.floor(totalReports * 0.35);
  let resolved = Math.floor(totalReports * 0.55);

  if (d.day === 12) { totalReports = 280; confirmed = 120; resolved = 80; }
  if (d.day === 22) { totalReports = 210; confirmed = 88; resolved = 60; }

  return { day: `Day ${d.day}`, totalReports, confirmed, resolved };
});

const top10Districts = [...districtRiskData]
  .sort((a, b) => b.activeAlerts - a.activeAlerts)
  .slice(0, 10);

const riskBarColors: Record<string, string> = {
  critical: '#ef4444',
  high: '#f59e0b',
  medium: '#eab308',
  low: '#22c55e',
  safe: '#14b8a6',
};

const CommandCenter = () => {
  const navigate = useNavigate();

  return (
    <PageWrapper>
      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <StatCard title="Active Alerts" value={14} icon={AlertTriangle} color="red" subtitle="6 confirmed outbreaks" />
        <StatCard title="Districts at Risk" value={11} icon={Map} color="amber" subtitle="out of 31 monitored" />
        <StatCard title="Villages Safe" value="89%" icon={Droplets} color="green" subtitle="2847 of 3200" />
        <StatCard title="ASHA Active" value={1243} icon={Users} color="teal" subtitle="of 1840 sanctioned" />
        <StatCard title="Cases Monitored" value={892} icon={Activity} color="blue" subtitle="892 under surveillance" />
        <StatCard title="AI Accuracy" value="91.4%" icon={Brain} color="indigo" subtitle="v4.2.1 · updated 6hrs ago" />
      </div>

      {/* Main 3-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mb-6">
        {/* Left column - Outbreaks */}
        <div className="lg:col-span-4">
          <OutbreakSummaryList outbreaks={outbreakData} />
        </div>

        {/* Center column - District Grid */}
        <div className="lg:col-span-5">
          <DistrictRiskGrid districts={districtRiskData} />
        </div>

        {/* Right column - Feed + AI */}
        <div className="lg:col-span-3 space-y-4">
          <ActivityFeed />
          <Card className="p-4 border-border">
            <h3 className="text-sm font-semibold text-foreground mb-3">AI Engine Status</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Model</span>
                <Badge variant="outline" className="text-[10px]">v4.2.1</Badge>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">Accuracy</span>
                  <span className="text-green-400">91.4%</span>
                </div>
                <Progress value={91.4} className="h-1.5" />
              </div>
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-muted-foreground">False Positive Rate</span>
                  <span className="text-amber-400">6.2%</span>
                </div>
                <Progress value={6.2} className="h-1.5" />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Pending Review</span>
                <Badge className="bg-status-critical text-status-critical-foreground border-0 text-[10px]">89</Badge>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Last Retrained</span>
                <span className="text-foreground">6 hours ago</span>
              </div>
              <Button size="sm" variant="outline" className="w-full text-xs" onClick={() => navigate('/ai-engine')}>
                View Full AI Report
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Bottom charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4 border-border">
          <h3 className="text-sm font-semibold text-foreground mb-4">State-Wide Disease Reports — Last 30 Days</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={diseaseReportData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 20%, 18%)" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} interval={4} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} />
              <RechartsTooltip
                contentStyle={{ backgroundColor: 'hsl(215, 25%, 13%)', border: '1px solid hsl(215, 20%, 18%)', borderRadius: '8px', fontSize: '12px' }}
                labelStyle={{ color: 'hsl(210, 20%, 92%)' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Line type="monotone" dataKey="totalReports" stroke="#3b82f6" strokeWidth={2} dot={false} name="Total Reports" />
              <Line type="monotone" dataKey="confirmed" stroke="#ef4444" strokeWidth={2} dot={false} name="Confirmed" />
              <Line type="monotone" dataKey="resolved" stroke="#22c55e" strokeWidth={2} dot={false} name="Resolved" />
            </LineChart>
          </ResponsiveContainer>
        </Card>

        <Card className="p-4 border-border">
          <h3 className="text-sm font-semibold text-foreground mb-4">District Alert Distribution — Top 10</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={top10Districts} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 20%, 18%)" />
              <XAxis type="number" tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} width={90} />
              <RechartsTooltip
                contentStyle={{ backgroundColor: 'hsl(215, 25%, 13%)', border: '1px solid hsl(215, 20%, 18%)', borderRadius: '8px', fontSize: '12px' }}
              />
              <Bar
                dataKey="activeAlerts"
                name="Active Alerts"
                radius={[0, 4, 4, 0]}
                fill="#f59e0b"
              />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </PageWrapper>
  );
};

export default CommandCenter;
