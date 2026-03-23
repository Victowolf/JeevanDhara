import { useState } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import StatCard from '@/components/shared/StatCard';
import StatusBadge from '@/components/shared/StatusBadge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Download, Plus, MapPin, CheckCircle, Search, AlertTriangle, Eye, ArrowUpRight } from 'lucide-react';
import { outbreakData } from '@/data/outbreakData';
import { districtRiskData } from '@/data/districtRiskData';
import { Outbreak } from '@/types';
import { toast } from 'sonner';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer
} from 'recharts';
import { cn } from '@/lib/utils';

const OutbreakManagement = () => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOutbreak, setSelectedOutbreak] = useState<Outbreak | null>(null);
  const [sortField, setSortField] = useState<keyof Outbreak>('severity');
  const [sortAsc, setSortAsc] = useState(false);

  const severityOrder = { critical: 0, high: 1, medium: 2, low: 3, safe: 4 };

  const filtered = outbreakData
    .filter((o) => statusFilter === 'all' || o.status === statusFilter)
    .filter((o) => severityFilter === 'all' || o.severity === severityFilter)
    .filter((o) => o.location.toLowerCase().includes(searchQuery.toLowerCase()) || o.disease.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => {
      if (sortField === 'severity') {
        const diff = severityOrder[a.severity] - severityOrder[b.severity];
        return sortAsc ? diff : -diff;
      }
      const aVal = a[sortField];
      const bVal = b[sortField];
      if (typeof aVal === 'number' && typeof bVal === 'number') return sortAsc ? aVal - bVal : bVal - aVal;
      return sortAsc ? String(aVal).localeCompare(String(bVal)) : String(bVal).localeCompare(String(aVal));
    });

  const handleSort = (field: keyof Outbreak) => {
    if (sortField === field) setSortAsc(!sortAsc);
    else { setSortField(field); setSortAsc(false); }
  };

  const caseProgression = Array.from({ length: selectedOutbreak?.dayActive || 1 }, (_, i) => ({
    day: `Day ${i + 1}`,
    cases: Math.floor((selectedOutbreak?.cases || 0) * ((i + 1) / (selectedOutbreak?.dayActive || 1)) * (0.6 + Math.random() * 0.4)),
  }));

  return (
    <PageWrapper>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-lg font-semibold text-foreground">Outbreak Management</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => toast.success('Exporting report...')}>
            <Download className="h-4 w-4 mr-1" /> Export Report
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-primary text-primary-foreground">
                <Plus className="h-4 w-4 mr-1" /> Raise New Alert
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader><DialogTitle>Raise New Alert</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <Select><SelectTrigger><SelectValue placeholder="Disease type" /></SelectTrigger>
                  <SelectContent><SelectItem value="cholera">Cholera</SelectItem><SelectItem value="typhoid">Typhoid</SelectItem><SelectItem value="diarrhea">Diarrhea</SelectItem></SelectContent></Select>
                <Select><SelectTrigger><SelectValue placeholder="District" /></SelectTrigger>
                  <SelectContent>{districtRiskData.map(d => <SelectItem key={d.name} value={d.name}>{d.name}</SelectItem>)}</SelectContent></Select>
                <Select><SelectTrigger><SelectValue placeholder="Severity" /></SelectTrigger>
                  <SelectContent><SelectItem value="critical">Critical</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="medium">Medium</SelectItem></SelectContent></Select>
                <Input type="number" placeholder="Estimated cases" />
                <Textarea placeholder="Description" />
                <Button className="w-full" onClick={() => toast.success('Alert raised successfully')}>Confirm Alert</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard title="Confirmed" value={6} icon={CheckCircle} color="red" />
        <StatCard title="Investigating" value={5} icon={Search} color="amber" />
        <StatCard title="Monitoring" value={3} icon={Eye} color="blue" />
        <StatCard title="Resolved This Month" value={28} icon={CheckCircle} color="green" />
      </div>

      {/* Filters */}
      <Card className="p-4 border-border mb-4">
        <div className="flex flex-wrap items-center gap-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Status" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All Status</SelectItem><SelectItem value="confirmed">Confirmed</SelectItem><SelectItem value="investigating">Investigating</SelectItem><SelectItem value="monitoring">Monitoring</SelectItem></SelectContent>
          </Select>
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-40"><SelectValue placeholder="Severity" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All Severity</SelectItem><SelectItem value="critical">Critical</SelectItem><SelectItem value="high">High</SelectItem><SelectItem value="medium">Medium</SelectItem></SelectContent>
          </Select>
          <Input placeholder="Search location or disease..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-60" />
        </div>
      </Card>

      {/* Table */}
      <Card className="border-border mb-6">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="cursor-pointer" onClick={() => handleSort('id')}>ID</TableHead>
              <TableHead className="cursor-pointer" onClick={() => handleSort('disease')}>Disease</TableHead>
              <TableHead className="cursor-pointer" onClick={() => handleSort('location')}>Location</TableHead>
              <TableHead className="cursor-pointer" onClick={() => handleSort('severity')}>Severity</TableHead>
              <TableHead className="cursor-pointer" onClick={() => handleSort('status')}>Status</TableHead>
              <TableHead className="cursor-pointer" onClick={() => handleSort('cases')}>Cases</TableHead>
              <TableHead className="cursor-pointer" onClick={() => handleSort('deaths')}>Deaths</TableHead>
              <TableHead className="cursor-pointer" onClick={() => handleSort('aiConfidence')}>AI Confidence</TableHead>
              <TableHead>Day</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((o) => (
              <TableRow key={o.id} className="hover:bg-accent/50">
                <TableCell><Badge variant="outline" className="font-mono text-[10px]">{o.id}</Badge></TableCell>
                <TableCell className="text-sm">{o.disease}</TableCell>
                <TableCell><span className="flex items-center gap-1 text-sm"><MapPin className="h-3 w-3 text-muted-foreground" />{o.location}</span></TableCell>
                <TableCell><StatusBadge status={o.severity} /></TableCell>
                <TableCell><StatusBadge status={o.status} /></TableCell>
                <TableCell className="font-bold text-sm">{o.cases}</TableCell>
                <TableCell className={cn('font-bold text-sm', o.deaths > 0 ? 'text-red-400' : 'text-muted-foreground')}>{o.deaths}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Progress value={o.aiConfidence} className="h-1.5 w-16" />
                    <span className="text-xs text-muted-foreground">{o.aiConfidence}%</span>
                  </div>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">Day {o.dayActive}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => setSelectedOutbreak(o)}>Details</Button>
                    <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => toast.info(`Escalating ${o.id}...`)}>
                      <ArrowUpRight className="h-3 w-3" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Cluster Map */}
      <Card className="p-4 border-border">
        <h3 className="text-sm font-semibold text-foreground mb-4">Outbreak Cluster Visualization</h3>
        <div className="grid grid-cols-6 gap-2 p-4 bg-secondary/30 rounded-lg">
          {districtRiskData.map((d) => {
            const outbreak = outbreakData.find(o => o.location.includes(d.name) || d.name.includes(o.location.split(' ')[0]));
            return (
              <Tooltip key={d.name}>
                <TooltipTrigger asChild>
                  <div className="relative flex items-center justify-center h-16 rounded border border-border bg-card/50">
                    <span className="text-[8px] text-muted-foreground text-center leading-tight px-1">{d.name}</span>
                    {outbreak && (
                      <div className={cn(
                        'absolute inset-0 flex items-center justify-center',
                      )}>
                        <div
                          className={cn(
                            'rounded-full animate-pulse-subtle',
                            outbreak.severity === 'critical' ? 'bg-red-500/60' : outbreak.severity === 'high' ? 'bg-amber-500/60' : 'bg-yellow-500/40'
                          )}
                          style={{ width: Math.max(12, outbreak.cases / 3), height: Math.max(12, outbreak.cases / 3) }}
                        />
                      </div>
                    )}
                  </div>
                </TooltipTrigger>
                <TooltipContent className="bg-popover border-border">
                  <p className="font-semibold text-xs">{d.name}</p>
                  {outbreak && <p className="text-xs">{outbreak.disease}: {outbreak.cases} cases</p>}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </div>
        <div className="flex items-center gap-4 mt-3">
          <div className="flex items-center gap-1"><div className="h-3 w-3 rounded-full bg-red-500/60" /><span className="text-[10px] text-muted-foreground">Critical</span></div>
          <div className="flex items-center gap-1"><div className="h-3 w-3 rounded-full bg-amber-500/60" /><span className="text-[10px] text-muted-foreground">High</span></div>
          <div className="flex items-center gap-1"><div className="h-3 w-3 rounded-full bg-yellow-500/40" /><span className="text-[10px] text-muted-foreground">Medium</span></div>
        </div>
      </Card>

      {/* Detail Sheet */}
      <Sheet open={!!selectedOutbreak} onOpenChange={() => setSelectedOutbreak(null)}>
        <SheetContent className="bg-card border-border w-full sm:max-w-lg overflow-y-auto">
          {selectedOutbreak && (
            <>
              <SheetHeader>
                <SheetTitle className="text-foreground">{selectedOutbreak.disease} — {selectedOutbreak.location}</SheetTitle>
              </SheetHeader>
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-secondary/50 p-3 rounded"><p className="text-xs text-muted-foreground">Cases</p><p className="text-lg font-bold text-foreground">{selectedOutbreak.cases}</p></div>
                  <div className="bg-secondary/50 p-3 rounded"><p className="text-xs text-muted-foreground">Deaths</p><p className="text-lg font-bold text-red-400">{selectedOutbreak.deaths}</p></div>
                  <div className="bg-secondary/50 p-3 rounded"><p className="text-xs text-muted-foreground">AI Confidence</p><p className="text-lg font-bold text-primary">{selectedOutbreak.aiConfidence}%</p></div>
                  <div className="bg-secondary/50 p-3 rounded"><p className="text-xs text-muted-foreground">Day Active</p><p className="text-lg font-bold text-foreground">{selectedOutbreak.dayActive}</p></div>
                </div>

                <div>
                  <h4 className="text-sm font-semibold text-foreground mb-2">Case Progression</h4>
                  <ResponsiveContainer width="100%" height={180}>
                    <AreaChart data={caseProgression}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 20%, 18%)" />
                      <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} />
                      <YAxis tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} />
                      <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(215, 25%, 13%)', border: '1px solid hsl(215, 20%, 18%)', borderRadius: '8px', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="cases" stroke="#ef4444" fill="#ef4444" fillOpacity={0.2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Escalation Panel */}
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-foreground">Escalation Actions</h4>
                  <Button variant="outline" className="w-full justify-start" size="sm" onClick={() => toast.success('Resource dispatch initiated')}>
                    Dispatch Resources
                  </Button>
                  <Button variant="outline" className="w-full justify-start" size="sm" onClick={() => toast.success('Escalated to Central Ministry')}>
                    Escalate to Central Ministry
                  </Button>
                  <Button variant="outline" className="w-full justify-start text-green-400" size="sm" onClick={() => toast.success('Outbreak marked as resolved')}>
                    Mark as Resolved
                  </Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </PageWrapper>
  );
};

export default OutbreakManagement;
