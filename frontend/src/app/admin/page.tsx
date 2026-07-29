'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { api, IAnalytics } from '../../services/api';
import { useToast } from '../providers';
import { 
  Calculator, 
  Globe, 
  Trash2, 
  Database, 
  TrendingUp, 
  RefreshCw, 
  ShieldAlert, 
  PieChart
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

export default function AdminPage() {
  const [stats, setStats] = useState<IAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [showConfirm, setShowConfirm] = useState<'calc' | 'curr' | null>(null);
  const { showToast } = useToast();

  useEffect(() => {
    setIsMounted(true);
    loadStats();
  }, []);

  const loadStats = async () => {
    setLoading(true);
    try {
      const data = await api.getAnalytics();
      setStats(data);
    } catch (err: any) {
      showToast(`Error fetching analytics: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async (type: 'calc' | 'curr') => {
    try {
      if (type === 'calc') {
        await api.clearCalculations();
        showToast('All calculations history cleared successfully', 'success');
      } else {
        await api.clearCurrencyHistory();
        showToast('All conversions history cleared successfully', 'success');
      }
      setShowConfirm(null);
      loadStats();
    } catch (err: any) {
      showToast(`Action failed: ${err.message}`, 'error');
    }
  };

  // Setup formatted chart data
  const trendsData = stats?.conversionsByDay.map((day, idx) => {
    const calcDay = stats.calculationsByDay[idx] || { count: 0 };
    return {
      name: day._id,
      Conversions: day.count,
      Calculations: calcDay.count,
    };
  }) || [];

  const topCurrenciesData = stats?.topCurrencies.map(c => ({
    name: c.currency,
    Count: c.count
  })) || [];

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8 max-w-6xl mx-auto pb-12">
        {/* Title Section */}
        <div className="flex items-center justify-between border-b border-border/40 pb-4">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-6 w-6 text-primary" />
            <h2 className="font-bold text-xl text-foreground">Admin Performance Center</h2>
          </div>
          <button
            onClick={loadStats}
            disabled={loading}
            className="p-2 rounded-lg border border-border/40 bg-card hover:bg-secondary text-muted-foreground hover:text-foreground cursor-pointer transition shadow-sm"
            title="Refresh statistics"
          >
            <RefreshCw className={`h-4.5 w-4.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* KPI Stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Total Calculations</span>
              <span className="text-3xl font-extrabold tracking-tight">
                {stats?.totalCalculations.toLocaleString() ?? '0'}
              </span>
            </div>
            <div className="p-3 bg-blue-500/10 text-blue-500 rounded-xl">
              <Calculator className="h-6 w-6" />
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Total Conversions</span>
              <span className="text-3xl font-extrabold tracking-tight">
                {stats?.totalConversions.toLocaleString() ?? '0'}
              </span>
            </div>
            <div className="p-3 bg-indigo-500/10 text-indigo-500 rounded-xl">
              <Globe className="h-6 w-6" />
            </div>
          </div>

          <div className="glass-card rounded-2xl p-5 flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">System Status</span>
              <span className="text-sm font-bold text-emerald-500 flex items-center gap-1.5 mt-1.5">
                <Database className="h-4.5 w-4.5" /> Healthy & Online
              </span>
            </div>
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
              <TrendingUp className="h-6 w-6 animate-pulse" />
            </div>
          </div>
        </div>

        {/* Charts Section */}
        {isMounted && stats && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Usage Trend Line Chart */}
            <div className="glass-card rounded-2xl p-6 flex flex-col gap-4">
              <h3 className="font-semibold text-sm text-foreground flex items-center gap-1.5 border-b border-border/40 pb-2.5">
                <PieChart className="h-4.5 w-4.5 text-blue-500" /> Usage Volume Trends (Last 7 Days)
              </h3>
              <div className="h-72 w-full text-xs">
                {trendsData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-muted-foreground">No chart logs available.</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorCalc" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorConv" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-gray-800" />
                      <XAxis dataKey="name" stroke="#64748b" />
                      <YAxis stroke="#64748b" />
                      <Tooltip contentStyle={{ background: 'rgba(21, 28, 44, 0.95)', border: 'none', borderRadius: '8px', color: '#fff' }} />
                      <Legend />
                      <Area type="monotone" dataKey="Calculations" stroke="#3b82f6" fillOpacity={1} fill="url(#colorCalc)" />
                      <Area type="monotone" dataKey="Conversions" stroke="#6366f1" fillOpacity={1} fill="url(#colorConv)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Popular target currencies chart */}
            <div className="glass-card rounded-2xl p-6 flex flex-col gap-4">
              <h3 className="font-semibold text-sm text-foreground flex items-center gap-1.5 border-b border-border/40 pb-2.5">
                <TrendingUp className="h-4.5 w-4.5 text-indigo-500" /> Popular Target Currencies (Top 5)
              </h3>
              <div className="h-72 w-full text-xs">
                {topCurrenciesData.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-muted-foreground">No chart logs available.</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={topCurrenciesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" className="dark:stroke-gray-800" />
                      <XAxis dataKey="name" stroke="#64748b" />
                      <YAxis stroke="#64748b" />
                      <Tooltip contentStyle={{ background: 'rgba(21, 28, 44, 0.95)', border: 'none', borderRadius: '8px', color: '#fff' }} />
                      <Bar dataKey="Count" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Database Maintenance and Clears */}
        <div className="glass-card rounded-2xl p-6 flex flex-col gap-5 border border-rose-500/10">
          <div className="border-b border-border/40 pb-3">
            <h3 className="font-bold text-sm text-rose-500 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5" /> Danger & Maintenance Control Center
            </h3>
            <p className="text-xs text-muted-foreground mt-1">
              Warning: clearing logs is permanent and cannot be undone. Always backup data first.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 p-4 rounded-xl bg-rose-500/5 border border-rose-500/10 flex flex-col gap-3">
              <span className="font-bold text-xs">Calculations History Database</span>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Purge all saved calculations and IP records.
              </p>
              <button
                onClick={() => setShowConfirm('calc')}
                className="w-full mt-auto py-2 bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Trash2 className="h-4 w-4" />
                Clear All Calculations
              </button>
            </div>

            <div className="flex-1 p-4 rounded-xl bg-rose-500/5 border border-rose-500/10 flex flex-col gap-3">
              <span className="font-bold text-xs">Conversions History Database</span>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Purge all currency conversion rates logs.
              </p>
              <button
                onClick={() => setShowConfirm('curr')}
                className="w-full mt-auto py-2 bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs rounded-lg transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Trash2 className="h-4 w-4" />
                Clear All Conversions
              </button>
            </div>
          </div>
        </div>

        {/* Confirmation modal backdrop */}
        {showConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <div className="bg-card border border-border/40 p-6 rounded-2xl max-w-sm w-full mx-4 shadow-xl flex flex-col gap-4 animate-scale-up text-center">
              <ShieldAlert className="h-10 w-10 text-rose-500 mx-auto" />
              <div className="flex flex-col gap-1.5">
                <span className="font-bold text-sm">Are you absolutely sure?</span>
                <p className="text-xs text-muted-foreground">
                  You are about to delete all {showConfirm === 'calc' ? 'calculation logs' : 'currency conversion logs'}. This action is completely irreversible.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowConfirm(null)}
                  className="flex-1 py-2 rounded-lg bg-secondary hover:bg-secondary/80 text-foreground font-semibold text-xs cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleClear(showConfirm)}
                  className="flex-1 py-2 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs cursor-pointer transition"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
