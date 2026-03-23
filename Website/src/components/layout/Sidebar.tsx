import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  LayoutDashboard,
  AlertTriangle,
  Droplets,
  Truck,
  Brain,
  FileText,
  ChevronLeft,
  ChevronRight,
  Menu,
} from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

const navItems = [
  { icon: LayoutDashboard, label: 'Command Center', path: '/' },
  { icon: AlertTriangle, label: 'Outbreak Management', path: '/outbreaks' },
  { icon: Droplets, label: 'Water Quality', path: '/water' },
  { icon: Truck, label: 'Resources', path: '/resources' },
  { icon: Brain, label: 'AI Engine', path: '/ai-engine' },
  { icon: FileText, label: 'Reports', path: '/reports' },
];

const systemStatus = [
  { label: 'API Status', status: 'Online', color: 'bg-green-500' },
  { label: 'Satellite Feed', status: 'Live', color: 'bg-green-500' },
  { label: 'SMS Gateway', status: 'Degraded', color: 'bg-amber-500' },
];

const SidebarContent = ({ collapsed, onToggle }: { collapsed: boolean; onToggle?: () => void }) => {
  const location = useLocation();

  return (
    <div className="flex flex-col h-full bg-sidebar">
      {/* Logo */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2">
          <Droplets className="h-7 w-7 text-primary shrink-0" />
          {!collapsed && (
            <div>
              <h1 className="text-sm font-bold text-foreground">Jeevan Dhara</h1>
              <p className="text-[10px] text-muted-foreground">Central Command</p>
            </div>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-2 space-y-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link key={item.path} to={item.path}>
              <div
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors',
                  isActive
                    ? 'bg-blue-500/10 text-blue-400 border-l-[3px] border-blue-500'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground border-l-[3px] border-transparent'
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* System Status */}
      {!collapsed && (
        <div className="p-4 border-t border-sidebar-border">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground mb-2">System Status</p>
          {systemStatus.map((s) => (
            <div key={s.label} className="flex items-center justify-between py-1">
              <span className="text-xs text-muted-foreground">{s.label}</span>
              <div className="flex items-center gap-1.5">
                <div className={cn('h-1.5 w-1.5 rounded-full', s.color)} />
                <span className="text-xs text-foreground">{s.status}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Collapse toggle */}
      {onToggle && (
        <div className="p-2 border-t border-sidebar-border">
          <Button variant="ghost" size="sm" onClick={onToggle} className="w-full text-muted-foreground">
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </Button>
        </div>
      )}
    </div>
  );
};

const Sidebar = ({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) => {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="fixed top-3 left-3 z-50 lg:hidden">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0 w-60 bg-sidebar">
          <SidebarContent collapsed={false} />
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen border-r border-sidebar-border transition-all duration-300 z-40',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      <SidebarContent collapsed={collapsed} onToggle={onToggle} />
    </aside>
  );
};

export default Sidebar;
