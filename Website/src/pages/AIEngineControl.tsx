import { useState } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Brain } from 'lucide-react';
import { aiModelInfo, aiPerformance, alertValidation, confidenceDistribution, featureImportance, recalibrations, recalibrationsPerDay } from '@/data/aiEngineData';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, ComposedChart, XAxis, YAxis, CartesianGrid,
  Tooltip as RechartsTooltip, ResponsiveContainer, Legend
} from 'recharts';

const metrics = [
  { label: 'Accuracy', value: aiPerformance.accuracy, color: 'green' },
  { label: 'Precision', value: aiPerformance.precision, color: 'green' },
  { label: 'Recall', value: aiPerformance.recall, color: 'green' },
  { label: 'F1 Score', value: aiPerformance.f1Score, color: 'green' },
  { label: 'False Positive Rate', value: aiPerformance.falsePositiveRate, color: 'amber' },
  { label: 'False Negative Rate', value: aiPerformance.falseNegativeRate, color: 'green' },
];

const validationData = [
  { name: 'True Positives', count: alertValidation.truePositives, color: '#22c55e' },
  { name: 'False Positives', count: alertValidation.falsePositives, color: '#ef4444' },
  { name: 'Pending Review', count: alertValidation.pendingReview, color: '#f59e0b' },
  { name: 'Dismissed', count: alertValidation.dismissed, color: '#6b7280' },
];

const confColors = ['#f59e0b', '#eab308', '#a3e635', '#22c55e', '#14b8a6'];

const predVsConfirmed = Array.from({ length: 30 }, (_, i) => ({
  day: `D${i + 1}`,
  predicted: 20 + Math.floor(Math.random() * 20) + (i === 11 ? 30 : 0) + (i === 21 ? 18 : 0),
  confirmed: 12 + Math.floor(Math.random() * 12) + (i === 11 ? 20 : 0) + (i === 21 ? 10 : 0),
}));

const recalibrationChartData = recalibrationsPerDay.map((v, i) => ({ day: `D${i + 1}`, count: v }));

const AIEngineControl = () => {
  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Brain className="h-5 w-5 text-primary" />
          <h1 className="text-lg font-semibold text-foreground">AI Engine Control Center</h1>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="bg-indigo-500/10 text-indigo-400 border-indigo-500/30">{aiModelInfo.version}</Badge>
          <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/30">Updated {aiModelInfo.lastRetrained}</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Performance Metrics */}
        <Card className="p-4 border-border">
          <h3 className="text-sm font-semibold text-foreground mb-4">Model Performance Metrics</h3>
          <div className="space-y-3">
            {metrics.map((m, i) => (
              <motion.div
                key={m.label}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-3"
              >
                <span className="text-sm text-muted-foreground w-40">{m.label}</span>
                <div className="flex-1">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ delay: i * 0.1 + 0.2, duration: 0.5 }}
                    style={{ transformOrigin: 'left' }}
                  >
                    <Progress value={m.value} className="h-2" />
                  </motion.div>
                </div>
                <span className={cn('text-sm font-bold w-14 text-right', m.color === 'green' ? 'text-green-400' : 'text-amber-400')}>
                  {m.value}%
                </span>
              </motion.div>
            ))}
          </div>
        </Card>

        {/* Alert Validation */}
        <Card className="p-4 border-border">
          <h3 className="text-sm font-semibold text-foreground mb-2">Alert Validation Summary</h3>
          <p className="text-xs text-muted-foreground mb-4">Generated: {alertValidation.alertsGenerated} · Validated: {alertValidation.validated}</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={validationData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 20%, 18%)" />
              <XAxis type="number" tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} width={100} />
              <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(215, 25%, 13%)', border: '1px solid hsl(215, 20%, 18%)', borderRadius: '8px', fontSize: '12px' }} />
              <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                {validationData.map((entry, i) => (
                  <motion.rect key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Confidence Distribution */}
        <Card className="p-4 border-border">
          <h3 className="text-sm font-semibold text-foreground mb-4">Alert Confidence Score Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={confidenceDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 20%, 18%)" />
              <XAxis dataKey="band" tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} />
              <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(215, 25%, 13%)', border: '1px solid hsl(215, 20%, 18%)', borderRadius: '8px', fontSize: '12px' }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {confidenceDistribution.map((_, i) => (
                  <motion.rect key={i} fill={confColors[i]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Feature Importance */}
        <Card className="p-4 border-border">
          <h3 className="text-sm font-semibold text-foreground mb-4">Global Feature Importance Weights</h3>
          <div className="space-y-2">
            {featureImportance.map((f) => (
              <div key={f.feature} className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground w-44 truncate">{f.feature}</span>
                <div className="flex-1">
                  <Progress value={f.weight} className={cn('h-1.5')} />
                </div>
                <span className={cn('text-xs font-bold w-10 text-right', f.weight >= 70 ? 'text-green-400' : f.weight >= 50 ? 'text-amber-400' : 'text-red-400')}>
                  {f.weight}%
                </span>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-muted-foreground mt-3">These weights are global averages. District-level weights vary based on local recalibrations.</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        {/* Feedback Loop */}
        <Card className="p-4 border-border">
          <h3 className="text-sm font-semibold text-foreground mb-2">Reinforcement Learning Feedback Loop</h3>
          <p className="text-xs text-muted-foreground mb-4">39 recalibrations this month</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={recalibrationChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 20%, 18%)" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} interval={4} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} />
              <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(215, 25%, 13%)', border: '1px solid hsl(215, 20%, 18%)', borderRadius: '8px', fontSize: '12px' }} />
              <Line type="monotone" dataKey="count" stroke="#14b8a6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
          <Table>
            <TableHeader><TableRow><TableHead>Alert ID</TableHead><TableHead>Issue Found</TableHead><TableHead>Action Taken</TableHead><TableHead>Impact</TableHead></TableRow></TableHeader>
            <TableBody>
              {recalibrations.map((r) => (
                <TableRow key={r.alertId}>
                  <TableCell className="font-mono text-xs">{r.alertId}</TableCell>
                  <TableCell className="text-xs">{r.issueFound}</TableCell>
                  <TableCell className="text-xs">{r.actionTaken}</TableCell>
                  <TableCell className="text-xs">{r.impact}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        {/* Predicted vs Confirmed */}
        <Card className="p-4 border-border">
          <h3 className="text-sm font-semibold text-foreground mb-4">Predicted vs Confirmed Outbreaks — 30 Days</h3>
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={predVsConfirmed}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(215, 20%, 18%)" />
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} interval={4} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(215, 15%, 55%)' }} />
              <RechartsTooltip contentStyle={{ backgroundColor: 'hsl(215, 25%, 13%)', border: '1px solid hsl(215, 20%, 18%)', borderRadius: '8px', fontSize: '12px' }} />
              <Legend wrapperStyle={{ fontSize: '11px' }} />
              <Bar dataKey="predicted" fill="#3b82f6" fillOpacity={0.5} name="Predicted" radius={[2, 2, 0, 0]} />
              <Line type="monotone" dataKey="confirmed" stroke="#ef4444" strokeWidth={2} dot={false} name="Confirmed" />
            </ComposedChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Model Controls */}
      <Card className="p-4 border-border">
        <h3 className="text-sm font-semibold text-foreground mb-4">Model Management</h3>
        <div className="flex flex-wrap items-center gap-3">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">Trigger Manual Retraining</Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader><DialogTitle>Confirm Retraining</DialogTitle></DialogHeader>
              <p className="text-sm text-muted-foreground">This will initiate a full model retraining cycle using all validated feedback. Estimated duration: 2-4 hours.</p>
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" size="sm">Cancel</Button>
                <Button size="sm" onClick={() => toast.success('Model retraining initiated')}>Confirm</Button>
              </div>
            </DialogContent>
          </Dialog>
          <Button variant="outline" size="sm" onClick={() => toast.info('Generating report...')}>Download Model Report PDF</Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm">View Training Data Sources</Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader><DialogTitle>Training Data Sources</DialogTitle></DialogHeader>
              <ul className="space-y-2 text-sm text-foreground">
                {['Citizen App Reports', 'ASHA Worker Logs', 'Government Water Test Results', 'Satellite Imagery', 'Hospital Records', 'Weather Data', 'Census Data'].map(s => (
                  <li key={s} className="flex items-center gap-2"><div className="h-1.5 w-1.5 rounded-full bg-primary" />{s}</li>
                ))}
              </ul>
            </DialogContent>
          </Dialog>
        </div>
      </Card>
    </PageWrapper>
  );
};

export default AIEngineControl;
