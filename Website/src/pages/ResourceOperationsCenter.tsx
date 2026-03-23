import { useState } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import StatusBadge from '@/components/shared/StatusBadge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Truck, Plus } from 'lucide-react';
import { ashaWorkforce, testKitInventory, medicineStock, vehicles, recentDeployments } from '@/data/resourceData';
import { districtRiskData } from '@/data/districtRiskData';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

const workforceData = [
  { name: 'Active', value: ashaWorkforce.currentlyActive, color: '#22c55e' },
  { name: 'On Leave', value: ashaWorkforce.onLeave, color: '#f59e0b' },
  { name: 'Training', value: ashaWorkforce.training, color: '#3b82f6' },
  { name: 'Uncontactable', value: ashaWorkforce.uncontactable, color: '#ef4444' },
];

const getStockStatus = (total: number, inStorage: number) => {
  const pct = (inStorage / total) * 100;
  if (pct < 15) return 'Critical';
  if (pct < 30) return 'Low Stock';
  return 'Adequate';
};

const ResourceOperationsCenter = () => {
  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Truck className="h-5 w-5 text-primary" />
          <h1 className="text-lg font-semibold text-foreground">Resource Operations Center</h1>
        </div>
        <Button size="sm" className="bg-primary text-primary-foreground" onClick={() => toast.info('Deploy Resources dialog')}>
          <Plus className="h-4 w-4 mr-1" /> Deploy Resources
        </Button>
      </div>

      {/* Workforce */}
      <Card className="p-4 border-border mb-6">
        <h3 className="text-sm font-semibold text-foreground mb-4">ASHA Workforce Status</h3>
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="w-48 h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={workforceData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" strokeWidth={2} stroke="hsl(215, 28%, 7%)">
                  {workforceData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(215, 25%, 13%)', border: '1px solid hsl(215, 20%, 18%)', borderRadius: '8px', fontSize: '12px' }} />
                <text x="50%" y="48%" textAnchor="middle" fill="hsl(210, 20%, 92%)" className="text-xl font-bold">{ashaWorkforce.totalSanctioned}</text>
                <text x="50%" y="58%" textAnchor="middle" fill="hsl(215, 15%, 55%)" className="text-[10px]">Total</text>
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex-1 space-y-2">
            {workforceData.map((w) => (
              <div key={w.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-sm" style={{ backgroundColor: w.color }} />
                  <span className="text-sm text-foreground">{w.name}</span>
                </div>
                <span className="text-sm font-bold text-foreground">{w.value}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Inventory */}
      <Card className="p-4 border-border mb-6">
        <Tabs defaultValue="kits">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground">Resource Inventory</h3>
            <TabsList>
              <TabsTrigger value="kits">Test Kits</TabsTrigger>
              <TabsTrigger value="medicine">Medicines</TabsTrigger>
              <TabsTrigger value="vehicles">Vehicles</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="kits">
            <Table>
              <TableHeader><TableRow><TableHead>Item</TableHead><TableHead>Total</TableHead><TableHead>Deployed</TableHead><TableHead>In Storage</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {testKitInventory.map((item) => {
                  const status = getStockStatus(item.total, item.inStorage);
                  return (
                    <TableRow key={item.item} className={cn(status === 'Critical' ? 'bg-red-500/5' : '')}>
                      <TableCell className="text-sm font-medium">{item.item}</TableCell>
                      <TableCell>{item.total.toLocaleString()}</TableCell>
                      <TableCell>{item.deployed.toLocaleString()}</TableCell>
                      <TableCell>{item.inStorage.toLocaleString()}</TableCell>
                      <TableCell><StatusBadge status={status} /></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TabsContent>

          <TabsContent value="medicine">
            <Table>
              <TableHeader><TableRow><TableHead>Item</TableHead><TableHead>Total</TableHead><TableHead>Deployed</TableHead><TableHead>In Storage</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>
                {medicineStock.map((item) => {
                  const status = getStockStatus(item.total, item.inStorage);
                  return (
                    <TableRow key={item.item} className={cn(status === 'Critical' ? 'bg-red-500/5' : '')}>
                      <TableCell className="text-sm font-medium">{item.item}</TableCell>
                      <TableCell>{item.total.toLocaleString()}</TableCell>
                      <TableCell>{item.deployed.toLocaleString()}</TableCell>
                      <TableCell>{item.inStorage.toLocaleString()}</TableCell>
                      <TableCell><StatusBadge status={status} /></TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TabsContent>

          <TabsContent value="vehicles">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { label: 'Ambulances', data: vehicles.ambulances },
                { label: 'Mobile Health Vans', data: vehicles.mobileHealthVans },
              ].map((v) => (
                <div key={v.label} className="bg-secondary/30 p-4 rounded-lg">
                  <h4 className="text-sm font-semibold text-foreground mb-3">{v.label}</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <div><p className="text-xs text-muted-foreground">Total</p><p className="text-lg font-bold text-foreground">{v.data.total}</p></div>
                    <div><p className="text-xs text-muted-foreground">Active</p><p className="text-lg font-bold text-green-400">{v.data.active}</p></div>
                    <div><p className="text-xs text-muted-foreground">Standby</p><p className="text-lg font-bold text-amber-400">{v.data.standby}</p></div>
                    <div><p className="text-xs text-muted-foreground">Maintenance</p><p className="text-lg font-bold text-red-400">{v.data.maintenance}</p></div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </Card>

      {/* Deployment Timeline + Quick Deploy */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4 border-border">
          <h3 className="text-sm font-semibold text-foreground mb-4">Recent Deployment Activity</h3>
          <div className="space-y-3">
            {recentDeployments.map((d, i) => (
              <div key={i} className="flex items-start gap-3 relative">
                <div className="flex flex-col items-center">
                  <div className={cn('h-3 w-3 rounded-full', d.status === 'Delivered' ? 'bg-green-500' : d.status === 'Active' ? 'bg-blue-500' : 'bg-amber-500')} />
                  {i < recentDeployments.length - 1 && <div className="w-px h-8 bg-border" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground">{d.quantity} {d.item} → {d.destination}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-muted-foreground">{d.timeAgo}</span>
                    <StatusBadge status={d.status} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-4 border-border">
          <h3 className="text-sm font-semibold text-foreground mb-4">Emergency Deployment</h3>
          <div className="space-y-3">
            <Select><SelectTrigger><SelectValue placeholder="Resource type" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="ors">ORS Packets</SelectItem>
                <SelectItem value="arsenic">Arsenic Kits</SelectItem>
                <SelectItem value="chlorine">Chlorine Tablets</SelectItem>
                <SelectItem value="asha">ASHA Workers</SelectItem>
                <SelectItem value="ambulance">Ambulance</SelectItem>
              </SelectContent>
            </Select>
            <Select><SelectTrigger><SelectValue placeholder="District" /></SelectTrigger>
              <SelectContent>{districtRiskData.map(d => <SelectItem key={d.name} value={d.name}>{d.name}</SelectItem>)}</SelectContent>
            </Select>
            <Input type="number" placeholder="Quantity" />
            <Select><SelectTrigger><SelectValue placeholder="Priority" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="normal">Normal</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
              </SelectContent>
            </Select>
            <Textarea placeholder="Deployment notes..." />
            <Button className="w-full bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => toast.success('Emergency deployment initiated. Logistics team notified.')}>
              Deploy Now
            </Button>
          </div>
        </Card>
      </div>
    </PageWrapper>
  );
};

export default ResourceOperationsCenter;
