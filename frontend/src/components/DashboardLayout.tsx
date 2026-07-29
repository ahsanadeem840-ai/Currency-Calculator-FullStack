'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from '../app/providers';
import { 
  Calculator, 
  Globe, 
  History as HistoryIcon, 
  Settings, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  Database,
  Calendar,
  Ruler,
  Activity
} from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [dbConnected, setDbConnected] = useState(true);

  // Simulation of health check
  useEffect(() => {
    fetch('http://localhost:5000/health')
      .then(res => setDbConnected(res.ok))
      .catch(() => setDbConnected(false));
  }, []);

  const navItems = [
    { name: 'Dashboard', href: '/', icon: Calculator },
    { name: 'Calculation Logs', href: '/history', icon: HistoryIcon },
    { name: 'Admin Console', href: '/admin', icon: Settings },
  ];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-background text-foreground">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-blue-500/10 blur-[120px] pointer-events-none dark:bg-blue-600/5" />
      <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none dark:bg-emerald-600/5" />

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col border-r border-border/40 glass bg-card/60 z-30">
        <div className="flex h-16 items-center px-6 gap-3 border-b border-border/40">
          <Globe className="h-6 w-6 text-primary animate-pulse" />
          <span className="font-bold text-lg bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-300">
            Global Calc
          </span>
        </div>
        <nav className="flex-1 space-y-1 px-4 py-6">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' 
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                <Icon className="h-5 w-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Database connectivity indicator & footer */}
        <div className="p-4 border-t border-border/40 space-y-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground px-2">
            <span className="flex items-center gap-1.5">
              <Database className={`h-3.5 w-3.5 ${dbConnected ? 'text-emerald-500' : 'text-amber-500'}`} />
              {dbConnected ? 'MongoDB Online' : 'Local Storage Mode'}
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
          </div>
          <p className="text-[10px] text-center text-muted-foreground/60">
            Rates updated daily • GCC v1.0
          </p>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden bg-background/80 backdrop-blur-sm">
          <div className="w-64 glass bg-card/90 h-full flex flex-col border-r border-border/40 p-4 animate-slide-in">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-border/40">
              <span className="font-bold bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-indigo-300">
                Global Calc
              </span>
              <button onClick={() => setIsSidebarOpen(false)}>
                <X className="h-6 w-6 text-muted-foreground" />
              </button>
            </div>
            <nav className="flex-1 space-y-1">
              {navItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                      isActive 
                        ? 'bg-primary text-primary-foreground' 
                        : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>
            <div className="mt-auto pt-4 border-t border-border/40 text-xs text-muted-foreground flex items-center gap-2">
              <Database className={`h-3.5 w-3.5 ${dbConnected ? 'text-emerald-500' : 'text-amber-500'}`} />
              {dbConnected ? 'Database Connected' : 'Local Storage Mode'}
            </div>
          </div>
        </div>
      )}

      {/* Main App Window */}
      <div className="flex flex-1 flex-col overflow-hidden relative">
        {/* Top Header */}
        <header className="flex h-16 items-center justify-between px-6 border-b border-border/40 glass bg-card/30 z-20">
          <button 
            className="md:hidden p-1 rounded-lg hover:bg-secondary" 
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu className="h-6 w-6 text-foreground" />
          </button>

          <h1 className="hidden md:block font-semibold text-lg text-foreground/90">
            {pathname === '/' ? 'Dashboard Overview' : pathname === '/history' ? 'System Records' : 'Administrator Control Panel'}
          </h1>

          <div className="flex items-center gap-4 ml-auto">
            {/* Theme Toggle */}
            <button 
              onClick={toggleTheme}
              className="p-2.5 rounded-lg border border-border/40 bg-card hover:bg-secondary transition-all cursor-pointer shadow-sm text-muted-foreground hover:text-foreground"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>
          </div>
        </header>

        {/* Content View */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 z-10">
          {children}
        </main>
      </div>
    </div>
  );
}
