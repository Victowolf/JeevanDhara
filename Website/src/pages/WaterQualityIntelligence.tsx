import { useState } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import StatCard from '@/components/shared/StatCard';
import StatusBadge from '@/components/shared/StatusBadge';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Droplets, TrendingDown, AlertTriangle, Gauge } from 'lucide-react';
import { dailyWaterQuality, districtWaterReadings, sensorNetwork } from '@/data/waterQualityData';
import { districtRiskData } from '@/data/districtRiskData';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, ReferenceLine,
  Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';

const paramColors = { ph: '#3b82f6', chlorine: '#22c55e', arsenic: '#ef4444', tds: '#f59e0b' };
const statusCellColors = { safe: 'bg-green-500/20 text-green-400', warning: 'bg-amber-500/20 text-amber-400', danger: 'bg-red-500/20 text-red-400' };

const mockSensors = Array.from({ length: 20 }, (_, i) => ({
  id: `SEN-${String(i + 1).padStart(4, '0')}`,
  district: districtRiskData[i % districtRiskData.length].name,
  location: `Zone ${(i % 5) + 1}, Sector ${(i % 8) + 1}`,
  status: i < 15 ? 'Active' : i < 18 ? 'Offline' : 'Maintenance',
  lastReading: `pH ${(6.2 + Math.random() * 1.5).toFixed(1)}`,
  battery: `${60 + Math.floor(Math.random() * 40)}%`,
  lastSync: i < 15 ? `${Math.floor(Math.random() * 30) + 1} min ago` : i < 18 ? '> 24 hrs' : '2 hrs ago',
}));

const satelliteFeeds = [
  { name: 'Sentinel-2 Optical', coverage: 'Northern Karnataka', updated: '4 hours ago', type: 'Surface Water Detection', status: 'Active' },
  { name: 'RISAT-1 SAR', coverage: 'Gadag-Bijapur', updated: '6 hours ago', type: 'Ground Moisture', status: 'Active' },
  { name: 'Landsat-8 Thermal', coverage: 'Full Karnataka', updated: '12 hours ago', type: 'Thermal Anomaly', status: 'Active' },
  { name: 'MODIS Aqua', coverage: 'Surface Water', updated: '2 hours ago', type: 'Water Body Mapping', status: 'Active' },
  { name: 'Sentinel-1 SAR', coverage: 'Flood Mapping', updated: '8 hours ago', type: 'Flood Extent', status: 'Active' },
  { name: 'Cartosat-3', coverage: 'High Resolution Urban', updated: '24 hours ago', type: 'Urban Infrastructure', status: 'Active' },
  { name: 'INSAT-3DR Weather', coverage: 'Monsoon Tracking', updated: '1 hour ago', type: 'Weather Prediction', status: 'Active' },
];

const chartData = dailyWaterQuality.map(d => ({ day: `D${d.day}`, ph: d.phViolations, chlorine: d.chlorineViolations, arsenic: d.arsenicViolations, tds: d.tdsViolations }));

const WaterQualityIntelligence = () => {
  const [satDialog, setSatDialog] = useState<string | null>(null);

  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Droplets className="h-5 w-5 text-primary" />
          <h1 className="text-lg font-semibold text-foreground">Water Quality Intelligence</h1>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/30">{sensorNetwork.active} sensors active</Badge>
          <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/30">{sensorNetwork.offline} offline</Badge>
        </div>
      </div>

      {/* Parameter cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard title="pH Average" value="6.9" icon={TrendingDown} color="amber" subtitle="Trending down" />
        <StatCard title="Chlorine Avg" value="0.7 mg/L" icon={Droplets} color="green" subtitle="Within safe range" />
        <StatCard title="Arsenic Violations" value={23} icon={AlertTriangle} color="red" subtitle="23 active violations" />
        <StatCard title="TDS Average" value="612 ppm" icon={Gauge} color="amber" subtitle="Above safe threshold" />
      </div>

      {/* Contamination Heatmap */}
      <Card className="p-4 border-border mb-6">
        <h3 className="text-sm font-semibold text-foreground mb-4">Parameter Violation Map by District</h3>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
          {districtWaterReadings.map((d) => (
            <Tooltip key={d.district}>
              <TooltipTrigger asChild>
                <div className="space-y-1 p-2 rounded bg-secondary/30">
                  <span className="text-[9px] text-foreground font-medium block text-center truncate">{d.district}</span>
                  <div className="grid grid-cols-2 gap-0.5">
                    <div className={cn('h-3 rounded-sm text-center', statusCellColors[d.ph.status])} title="pH" />
                    <div className={cn('h-3 rounded-sm text-center', statusCellColors[d.chlorine.status])} title="Cl" />
                    <div className={cn('h-3 rounded-sm text-center', statusCellColors[d.arsenic.status])} title="As" />
                    <div className={cn('h-3 rounded-sm text-center', statusCellColors[d.tds.status])} title="TDS" />
                  </div>
                </div>
              </TooltipTrigger>
              <TooltipContent className="bg-popover border-border">
                <p className="font-semibold text-xs mb-1">{d.district}</p>
                <p className="text-xs">pH: {d.ph.value} ({d.ph.status})</p>
                <p className="text-xs">Chlorine: {d.chlorine.value} mg/L ({d.chlorine.status})</p>
                <p className="text-xs">Arsenic: {d.arsenic.value} mg/L ({d.arsenic.status})</p>
                <p className="text-xs">TDS: {d.tds.value} ppm ({d.tds.status})</p>
              </TooltipContent>
            </Tooltip>
          ))}
        </div>
        <div className="flex items-center gap-4 mt-3">
          <span className="text-[10px] text-muted-foreground">Legend:</span>
          {['pH', 'Chlorine', 'Arsenic', 'TDS'].map((p, i) => (
            <span key={p} className="text-[10px] text-muted-foreground">{['↖', '↗', '↙', '↘'][i]} {p}</span>
          ))}
          <span className="text-[10px] flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-green-500/40" /> Safe</span>
          <span className="text-[10px] flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-amber-500/40" /> Warning</span>
          <span className="text-[10px] flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-red-500/40" /> Danger</span>
        </div>
      </Card>

      {/* Trend Charts */}
      <Card className="p-4 border-border mb-6">
        <Tabs defaultValue="ph">
          <TabsList className="mb-4">
            <TabsTrigger value="ph">pH</TabsTrigger>
            <TabsTrigger value="chlorine">Chlorine</TabsTrigger>
            <TabsTrigger value="arsenic">Arsenic</TabsTrigger>
            <TabsTrigger value="tds">TDS</TabsTrigger>
          </TabsList>
          {(['ph', 'chlorine', 'arsenic', 'tds'] as const).map((param) => (
            <TabsContent key={param} value={param}>
              <h4 className="text-sm font-semibold text-foreground mb-2">{param.toUpperCase()} Violations — 30 Day Trend</h4>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 20%, 18%)" />
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} />
                  <YAxis tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} />
                  <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(215, 25%, 13%)', border: '1px solid hsl(215, 20%, 18%)', borderRadius: '8px', fontSize: '12px' }} />
                  <ReferenceLine y={param === 'arsenic' ? 5 : param === 'chlorine' ? 20 : 25} stroke="#ef4444" strokeDasharray="5 5" label={{ value: 'Threshold', fill: '#ef4444', fontSize: 10 }} />
                  <Line type="monotone" dataKey={param} stroke={paramColors[param]} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </TabsContent>
          ))}
        </Tabs>
      </Card>

      {/* Sensor Table */}
      <Card className="border-border mb-6">
        <div className="p-4">
          <h3 className="text-sm font-semibold text-foreground mb-2">Water Quality Sensor Network</h3>
          <div className="flex items-center gap-4 mb-4">
            <span className="text-xs"><span className="font-bold text-foreground">{sensorNetwork.total}</span> <span className="text-muted-foreground">total</span></span>
            <span className="text-xs text-green-400">{sensorNetwork.active} active</span>
            <span className="text-xs text-red-400">{sensorNetwork.offline} offline</span>
            <span className="text-xs text-amber-400">{sensorNetwork.maintenance} maintenance</span>
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow><TableHead>Sensor ID</TableHead><TableHead>District</TableHead><TableHead>Location</TableHead><TableHead>Status</TableHead><TableHead>Last Reading</TableHead><TableHead>Battery</TableHead><TableHead>Last Sync</TableHead><TableHead>Actions</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {mockSensors.map((s) => (
              <TableRow key={s.id} className={cn(s.status === 'Offline' ? 'bg-red-500/5' : s.status === 'Maintenance' ? 'bg-amber-500/5' : '')}>
                <TableCell className="font-mono text-xs">{s.id}</TableCell>
                <TableCell className="text-sm">{s.district}</TableCell>
                <TableCell className="text-sm">{s.location}</TableCell>
                <TableCell><StatusBadge status={s.status} /></TableCell>
                <TableCell className="text-xs">{s.lastReading}</TableCell>
                <TableCell className="text-xs">{s.battery}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{s.lastSync}</TableCell>
                <TableCell>
                  {s.status === 'Offline' ? (
                    <Button variant="outline" size="sm" className="text-xs h-7 text-amber-400" onClick={() => toast.info('Battery replacement requested')}>Replace Battery</Button>
                  ) : (
                    <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => toast.info(`Pinging ${s.id}...`)}>Ping</Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Satellite Integration */}
      <Card className="p-4 border-border">
        <h3 className="text-sm font-semibold text-foreground mb-4">Satellite Data Integration</h3>
        <div className="space-y-2">
          {satelliteFeeds.map((f) => (
            <div key={f.name} className="flex items-center justify-between p-3 rounded bg-secondary/30">
              <div className="flex-1">
                <p className="text-sm font-medium text-foreground">{f.name}</p>
                <p className="text-xs text-muted-foreground">{f.coverage} · {f.type}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">{f.updated}</span>
                <StatusBadge status={f.status} />
                <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => setSatDialog(f.name)}>View Image</Button>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Dialog open={!!satDialog} onOpenChange={() => setSatDialog(null)}>
        <DialogContent className="bg-card border-border max-w-lg">
          <DialogHeader><DialogTitle>{satDialog}</DialogTitle></DialogHeader>
          <div className="bg-secondary/50 rounded-lg h-64 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <p className="text-sm">Satellite Image</p>
              <p className="text-xs mt-1">Latest capture from {satDialog}</p>
              <p className="text-xs">Resolution: 10m/px · Coverage: Karnataka</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </PageWrapper>
  );
};

export default WaterQualityIntelligence;
