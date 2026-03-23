import { useState } from 'react';
import PageWrapper from '@/components/layout/PageWrapper';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { FileText, Download, Eye } from 'lucide-react';
import { districtRiskData } from '@/data/districtRiskData';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const sections = ['Executive Summary', 'Outbreak Details', 'Water Quality Data', 'Resource Deployment', 'AI Metrics', 'District Breakdown', 'Recommendations'];

const prebuiltReports = [
  { name: 'Weekly Disease Surveillance Summary', coverage: 'All Karnataka', lastGenerated: '2 days ago', size: '2.4 MB' },
  { name: 'Monthly Water Quality Analysis', coverage: 'All Karnataka', lastGenerated: '8 days ago', size: '8.1 MB' },
  { name: 'ASHA Deployment Report', coverage: 'All Karnataka', lastGenerated: '1 day ago', size: '1.2 MB' },
  { name: 'AI Model Performance Report', coverage: 'All Karnataka', lastGenerated: '6 hours ago', size: '0.8 MB' },
  { name: 'Gadag District Emergency Brief', coverage: 'Gadag', lastGenerated: '3 hours ago', size: '0.4 MB' },
  { name: 'Bijapur Arsenic Contamination Brief', coverage: 'Bijapur', lastGenerated: '5 hours ago', size: '0.3 MB' },
  { name: 'Q3 2024 State Health Summary', coverage: 'All Karnataka', lastGenerated: '22 days ago', size: '18.6 MB' },
  { name: 'Central Ministry Monthly Brief', coverage: 'All Karnataka', lastGenerated: '8 days ago', size: '5.2 MB' },
];

const scheduledReports = [
  { name: 'Daily Surveillance Digest', frequency: 'Daily', next: 'Tomorrow 06:00', recipients: 'State Health Secretary, DHOs', enabled: true },
  { name: 'Weekly Outbreak Summary', frequency: 'Weekly', next: 'Monday 08:00', recipients: 'Central Ministry, State Officials', enabled: true },
  { name: 'Monthly Water Quality Report', frequency: 'Monthly', next: '1st April 2024', recipients: 'Water Board, Health Dept', enabled: true },
  { name: 'AI Performance Weekly', frequency: 'Weekly', next: 'Friday 18:00', recipients: 'Technical Team', enabled: false },
  { name: 'Resource Utilization Report', frequency: 'Bi-weekly', next: '28th March 2024', recipients: 'Logistics, State Admin', enabled: true },
];

const ReportsAndExports = () => {
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previewReport, setPreviewReport] = useState<string | null>(null);

  const handleGenerate = () => {
    setGenerating(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setGenerating(false);
          toast.success('Report ready. Downloading...');
          return 100;
        }
        return prev + 3.33;
      });
    }, 100);
  };

  return (
    <PageWrapper>
      <div className="flex items-center gap-2 mb-6">
        <FileText className="h-5 w-5 text-primary" />
        <h1 className="text-lg font-semibold text-foreground">Reports & Exports</h1>
      </div>

      {/* Report Generator */}
      <Card className="p-4 border-border mb-6">
        <h3 className="text-sm font-semibold text-foreground mb-4">Generate Custom Report</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select><SelectTrigger><SelectValue placeholder="Report type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="disease">Disease Surveillance Summary</SelectItem>
              <SelectItem value="water">Water Quality Report</SelectItem>
              <SelectItem value="resource">Resource Utilization Report</SelectItem>
              <SelectItem value="ai">AI Performance Report</SelectItem>
              <SelectItem value="district">District Comparison Report</SelectItem>
              <SelectItem value="full">Full State Health Report</SelectItem>
            </SelectContent>
          </Select>

          <Select><SelectTrigger><SelectValue placeholder="District" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Districts</SelectItem>
              {districtRiskData.map(d => <SelectItem key={d.name} value={d.name}>{d.name}</SelectItem>)}
            </SelectContent>
          </Select>

          <Input type="date" placeholder="From date" />
          <Input type="date" placeholder="To date" />

          <div className="md:col-span-2">
            <p className="text-xs text-muted-foreground mb-2">Include Sections:</p>
            <div className="flex flex-wrap gap-4">
              {sections.map(s => (
                <div key={s} className="flex items-center gap-2">
                  <Checkbox id={s} defaultChecked />
                  <label htmlFor={s} className="text-xs text-foreground">{s}</label>
                </div>
              ))}
            </div>
          </div>

          <Select><SelectTrigger><SelectValue placeholder="Format" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="pdf">PDF</SelectItem>
              <SelectItem value="csv">Excel CSV</SelectItem>
              <SelectItem value="doc">Word Document</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="mt-4">
          {generating && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-3">
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">Generating report... {Math.floor(progress)}%</p>
            </motion.div>
          )}
          <Button className="w-full" onClick={handleGenerate} disabled={generating}>
            Generate Report
          </Button>
        </div>
      </Card>

      {/* Pre-built Reports */}
      <Card className="border-border mb-6">
        <div className="p-4">
          <h3 className="text-sm font-semibold text-foreground">Standard Reports</h3>
        </div>
        <Table>
          <TableHeader>
            <TableRow><TableHead>Report Name</TableHead><TableHead>Coverage</TableHead><TableHead>Last Generated</TableHead><TableHead>Size</TableHead><TableHead>Actions</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {prebuiltReports.map((r) => (
              <TableRow key={r.name}>
                <TableCell className="text-sm font-medium">{r.name}</TableCell>
                <TableCell className="text-sm">{r.coverage}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{r.lastGenerated}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{r.size}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => toast.success(`Downloading ${r.name}...`)}>
                      <Download className="h-3 w-3 mr-1" /> Download
                    </Button>
                    <Button variant="ghost" size="sm" className="text-xs h-7" onClick={() => setPreviewReport(r.name)}>
                      <Eye className="h-3 w-3 mr-1" /> View
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Scheduled Reports */}
      <Card className="border-border">
        <div className="p-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">Scheduled Automatic Reports</h3>
          <Button variant="outline" size="sm" onClick={() => toast.info('Schedule dialog opened')}>Add Schedule</Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow><TableHead>Report Name</TableHead><TableHead>Frequency</TableHead><TableHead>Next Generation</TableHead><TableHead>Recipients</TableHead><TableHead>Status</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {scheduledReports.map((r) => (
              <TableRow key={r.name}>
                <TableCell className="text-sm font-medium">{r.name}</TableCell>
                <TableCell className="text-sm">{r.frequency}</TableCell>
                <TableCell className="text-sm text-muted-foreground">{r.next}</TableCell>
                <TableCell className="text-xs text-muted-foreground max-w-48 truncate">{r.recipients}</TableCell>
                <TableCell><Switch defaultChecked={r.enabled} onCheckedChange={() => toast.success(`Schedule ${r.enabled ? 'disabled' : 'enabled'}`)} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Preview Dialog */}
      <Dialog open={!!previewReport} onOpenChange={() => setPreviewReport(null)}>
        <DialogContent className="bg-card border-border max-w-2xl">
          <DialogHeader><DialogTitle>{previewReport}</DialogTitle></DialogHeader>
          <div className="bg-secondary/30 rounded-lg p-6 space-y-4">
            <h2 className="text-lg font-bold text-foreground">{previewReport}</h2>
            <p className="text-sm text-muted-foreground">
              This report covers the latest surveillance data for Karnataka state. 
              As of the current reporting period, 14 active outbreak alerts are being monitored across 31 districts. 
              6 outbreaks have been confirmed, with 892 cases under active surveillance. 
              Water quality monitoring shows 89% of 3,200 villages maintaining safe water supply levels.
            </p>
            <div className="bg-secondary/50 rounded h-32 flex items-center justify-center">
              <p className="text-xs text-muted-foreground">[ Chart Visualization Placeholder ]</p>
            </div>
            <p className="text-xs text-muted-foreground">Generated by Jeevan Dhara Central Command · AI Model v4.2.1</p>
          </div>
        </DialogContent>
      </Dialog>
    </PageWrapper>
  );
};

export default ReportsAndExports;
