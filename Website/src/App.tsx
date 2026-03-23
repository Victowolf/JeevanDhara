import { useState } from 'react';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";
import CommandCenter from "@/pages/CommandCenter";
import OutbreakManagement from "@/pages/OutbreakManagement";
import WaterQualityIntelligence from "@/pages/WaterQualityIntelligence";
import ResourceOperationsCenter from "@/pages/ResourceOperationsCenter";
import AIEngineControl from "@/pages/AIEngineControl";
import ReportsAndExports from "@/pages/ReportsAndExports";
import NotFound from "@/pages/NotFound";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

const queryClient = new QueryClient();

const AppLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const isMobile = useIsMobile();

  return (
    <div className="min-h-screen bg-background">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <div className={cn(
        'transition-all duration-300',
        isMobile ? 'ml-0' : collapsed ? 'ml-16' : 'ml-60'
      )}>
        <TopBar />
        <main className="overflow-auto" style={{ height: 'calc(100vh - 56px)' }}>
          <Routes>
            <Route path="/" element={<CommandCenter />} />
            <Route path="/outbreaks" element={<OutbreakManagement />} />
            <Route path="/water" element={<WaterQualityIntelligence />} />
            <Route path="/resources" element={<ResourceOperationsCenter />} />
            <Route path="/ai-engine" element={<AIEngineControl />} />
            <Route path="/reports" element={<ReportsAndExports />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <BrowserRouter>
        <AppLayout />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
