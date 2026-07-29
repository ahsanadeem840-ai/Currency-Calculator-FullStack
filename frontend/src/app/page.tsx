'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/DashboardLayout';
import Calculator from '../components/Calculator';
import CurrencyConverter from '../components/CurrencyConverter';
import UnitConverter from '../components/UnitConverter';
import BmiCalculator from '../components/BmiCalculator';
import AgeCalculator from '../components/AgeCalculator';
import { api, ICalculation, ICurrencyConversion } from '../services/api';
import { 
  Calculator as CalcIcon, 
  Globe, 
  Ruler, 
  Activity, 
  Calendar,
  History,
  TrendingUp,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';

type TabType = 'calc' | 'currency' | 'unit' | 'bmi' | 'age';

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>('calc');
  const [recentCalcs, setRecentCalcs] = useState<ICalculation[]>([]);
  const [recentConvs, setRecentConvs] = useState<ICurrencyConversion[]>([]);

  const fetchRecent = async () => {
    try {
      const cData = await api.getCalculations({ limit: 3 });
      setRecentCalcs(cData.data || []);
      
      const currData = await api.getCurrencyHistory({ limit: 3 });
      setRecentConvs(currData.data || []);
    } catch (err) {
      console.error('Error fetching recent records:', err);
    }
  };

  useEffect(() => {
    fetchRecent();
    // Refresh quick log when activeTab changes (since user might have run fresh conversions/calcs!)
    const timer = setTimeout(fetchRecent, 500);
    return () => clearTimeout(timer);
  }, [activeTab]);

  const tabs = [
    { id: 'calc', label: 'Calculator', icon: CalcIcon, component: Calculator },
    { id: 'currency', label: 'Currency Exchange', icon: Globe, component: CurrencyConverter },
    { id: 'unit', label: 'Unit Converter', icon: Ruler, component: UnitConverter },
    { id: 'bmi', label: 'BMI Calculator', icon: Activity, component: BmiCalculator },
    { id: 'age', label: 'Age Calculator', icon: Calendar, component: AgeCalculator },
  ];

  const ActiveComponent = tabs.find(t => t.id === activeTab)?.component || Calculator;

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-8 max-w-6xl mx-auto">
        {/* Tab Headers */}
        <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-none border-b border-border/40">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabType)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                  isActive 
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' 
                    : 'bg-card/40 border border-border/40 text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Selected Component View */}
        <div className="w-full flex-1 min-h-[400px] animate-fade-in">
          <ActiveComponent />
        </div>

        {/* Quick History Overview Feed */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          {/* Calculations feed */}
          <div className="glass-card rounded-2xl p-5 flex flex-col gap-3">
            <div className="flex justify-between items-center border-b border-border/40 pb-2.5">
              <h3 className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                <History className="h-4 w-4 text-primary" /> Recent Calculations
              </h3>
              <Link href="/history" className="text-[10px] text-primary hover:underline flex items-center font-medium">
                View all <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              {recentCalcs.length === 0 ? (
                <p className="text-[11px] text-muted-foreground text-center py-4">No calculations saved yet.</p>
              ) : (
                recentCalcs.map((item) => (
                  <div key={item._id} className="flex justify-between items-center text-xs font-mono py-1.5 px-3 rounded bg-secondary/20">
                    <span className="text-muted-foreground truncate max-w-[60%]">{item.expression}</span>
                    <span className="font-bold text-foreground truncate">{item.result}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Conversions feed */}
          <div className="glass-card rounded-2xl p-5 flex flex-col gap-3">
            <div className="flex justify-between items-center border-b border-border/40 pb-2.5">
              <h3 className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-indigo-500" /> Recent Conversions
              </h3>
              <Link href="/history" className="text-[10px] text-indigo-500 hover:underline flex items-center font-medium">
                View all <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="flex flex-col gap-2">
              {recentConvs.length === 0 ? (
                <p className="text-[11px] text-muted-foreground text-center py-4">No conversions saved yet.</p>
              ) : (
                recentConvs.map((item) => (
                  <div key={item._id} className="flex justify-between items-center text-xs font-mono py-1.5 px-3 rounded bg-secondary/20">
                    <span className="text-muted-foreground truncate max-w-[65%]">
                      {item.amount} {item.baseCurrency} → {item.targetCurrency}
                    </span>
                    <span className="font-bold text-foreground">
                      {item.convertedAmount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
