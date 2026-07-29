'use client';

import React, { useState, useEffect } from 'react';
import { Globe, ArrowRightLeft, Star, Search, RefreshCw, Bookmark } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../app/providers';

const CURRENCY_LIST = [
  { code: 'USD', name: 'United States Dollar', country: 'United States', flag: '🇺🇸' },
  { code: 'EUR', name: 'Euro', country: 'Eurozone', flag: '🇪🇺' },
  { code: 'GBP', name: 'British Pound Sterling', country: 'United Kingdom', flag: '🇬🇧' },
  { code: 'INR', name: 'Indian Rupee', country: 'India', flag: '🇮🇳' },
  { code: 'PKR', name: 'Pakistani Rupee', country: 'Pakistan', flag: '🇵🇰' },
  { code: 'AED', name: 'UAE Dirham', country: 'United Arab Emirates', flag: '🇦🇪' },
  { code: 'SAR', name: 'Saudi Riyal', country: 'Saudi Arabia', flag: '🇸🇦' },
  { code: 'JPY', name: 'Japanese Yen', country: 'Japan', flag: '🇯🇵' },
  { code: 'CAD', name: 'Canadian Dollar', country: 'Canada', flag: '🇨🇦' },
  { code: 'AUD', name: 'Australian Dollar', country: 'Australia', flag: '🇦🇺' },
  { code: 'CNY', name: 'Chinese Yuan', country: 'China', flag: '🇨🇳' },
  { code: 'NZD', name: 'New Zealand Dollar', country: 'New Zealand', flag: '🇳🇿' },
  { code: 'CHF', name: 'Swiss Franc', country: 'Switzerland', flag: '🇨🇭' },
  { code: 'SGD', name: 'Singapore Dollar', country: 'Singapore', flag: '🇸🇬' },
  { code: 'HKD', name: 'Hong Kong Dollar', country: 'Hong Kong', flag: '🇭🇰' },
  { code: 'TRY', name: 'Turkish Lira', country: 'Turkey', flag: '🇹🇷' },
  { code: 'ZAR', name: 'South African Rand', country: 'South Africa', flag: '🇿🇦' },
  { code: 'BRL', name: 'Brazilian Real', country: 'Brazil', flag: '🇧🇷' },
  { code: 'MXN', name: 'Mexican Peso', country: 'Mexico', flag: '🇲🇽' },
  { code: 'RUB', name: 'Russian Ruble', country: 'Russia', flag: '🇷🇺' }
];

export default function CurrencyConverter() {
  const [base, setBase] = useState('USD');
  const [target, setTarget] = useState('PKR');
  const [amount, setAmount] = useState('1');
  const [result, setResult] = useState<number | null>(null);
  const [rates, setRates] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [searchGrid, setSearchGrid] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const { showToast } = useToast();

  // Load favorites from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('gcc_favorites');
    if (saved) {
      setFavorites(JSON.parse(saved));
    } else {
      setFavorites(['USD', 'EUR', 'GBP', 'PKR', 'INR']);
    }
  }, []);

  const saveFavorites = (list: string[]) => {
    setFavorites(list);
    localStorage.setItem('gcc_favorites', JSON.stringify(list));
  };

  const toggleFavorite = (code: string) => {
    if (favorites.includes(code)) {
      saveFavorites(favorites.filter(c => c !== code));
      showToast(`${code} removed from favorites`, 'info');
    } else {
      saveFavorites([...favorites, code]);
      showToast(`${code} added to favorites`, 'success');
    }
  };

  // Fetch exchange rates for the base currency
  const fetchRates = async () => {
    setLoading(true);
    try {
      const data = await api.getRates(base);
      setRates(data || {});
    } catch (err: any) {
      showToast(`Error loading rates: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRates();
  }, [base]);

  // Handle standard Conversion
  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
      showToast('Please enter a valid amount greater than 0', 'error');
      return;
    }

    setLoading(true);
    try {
      const numAmount = parseFloat(amount);
      const data = await api.convertCurrency(base, target, numAmount);
      setResult(data.convertedAmount);
      showToast(`Converted successfully: ${numAmount} ${base} = ${data.convertedAmount.toFixed(2)} ${target}`, 'success');
    } catch (err: any) {
      showToast(`Conversion failed: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSwap = () => {
    const temp = base;
    setBase(target);
    setTarget(temp);
    setResult(null);
  };

  // Filters the grid of 1 unit conversion mapping
  const filteredGridItems = CURRENCY_LIST.filter(item => {
    if (item.code === base) return false; // Don't convert base to itself
    const term = searchGrid.toLowerCase();
    return (
      item.code.toLowerCase().includes(term) ||
      item.name.toLowerCase().includes(term) ||
      item.country.toLowerCase().includes(term)
    );
  });

  // Sort grid so favorites are on top
  const sortedGridItems = [...filteredGridItems].sort((a, b) => {
    const aFav = favorites.includes(a.code) ? 1 : 0;
    const bFav = favorites.includes(b.code) ? 1 : 0;
    return bFav - aFav;
  });

  return (
    <div className="flex flex-col gap-6 w-full h-full max-w-4xl mx-auto">
      {/* Conversion Form Card */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4 border-b border-border/40 pb-3">
          <Globe className="h-5 w-5 text-primary" />
          <h2 className="font-semibold text-base text-foreground">Exchange Rate Converter</h2>
        </div>

        <form onSubmit={handleConvert} className="flex flex-col gap-4 md:flex-row md:items-end">
          {/* Amount input */}
          <div className="flex-1 flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">Amount</label>
            <input
              type="number"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setResult(null);
              }}
              placeholder="e.g. 100"
              className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none font-medium text-sm transition"
            />
          </div>

          {/* Base Dropdown */}
          <div className="flex-1 flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">From</label>
            <select
              value={base}
              onChange={(e) => {
                setBase(e.target.value);
                setResult(null);
              }}
              className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none font-medium text-sm transition cursor-pointer"
            >
              {CURRENCY_LIST.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.code} - {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Swap Trigger */}
          <div className="flex justify-center md:pb-1">
            <button
              type="button"
              onClick={handleSwap}
              className="p-3 rounded-full border border-border/40 bg-secondary/80 hover:bg-secondary text-primary transition active:scale-95 shadow cursor-pointer"
              title="Swap currencies"
            >
              <ArrowRightLeft className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Target Dropdown */}
          <div className="flex-1 flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-muted-foreground uppercase">To</label>
            <select
              value={target}
              onChange={(e) => {
                setTarget(e.target.value);
                setResult(null);
              }}
              className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none font-medium text-sm transition cursor-pointer"
            >
              {CURRENCY_LIST.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.flag} {c.code} - {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Convert action */}
          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full md:w-auto px-6 py-2.5 rounded-lg bg-primary hover:bg-primary/95 text-primary-foreground font-semibold shadow-md shadow-primary/20 transition cursor-pointer flex items-center justify-center gap-2 text-sm"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Convert'}
            </button>
          </div>
        </form>

        {/* Display Conversion Result */}
        {result !== null && (
          <div className="mt-6 p-4 rounded-xl bg-primary/5 border border-primary/20 flex flex-col items-center justify-center text-center gap-1 animate-fade-in-up">
            <span className="text-xs font-medium text-muted-foreground">
              {amount} {base} =
            </span>
            <span className="text-2xl md:text-3xl font-bold text-primary tracking-tight">
              {result.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 4 })} {target}
            </span>
            <span className="text-[10px] text-muted-foreground mt-1">
              Rate: 1 {base} = {rates[target]?.toFixed(4)} {target}
            </span>
          </div>
        )}
      </div>

      {/* 1 Base Unit to All Currencies Grid */}
      <div className="glass-card rounded-2xl p-6 flex flex-col gap-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center justify-between border-b border-border/40 pb-3">
          <div className="flex items-center gap-2">
            <Bookmark className="h-5 w-5 text-indigo-500" />
            <h3 className="font-semibold text-base text-foreground">
              Value of 1 {base} in Other Currencies
            </h3>
          </div>
          
          {/* Search field */}
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchGrid}
              onChange={(e) => setSearchGrid(e.target.value)}
              placeholder="Search by country or code..."
              className="w-full pl-9 pr-4 py-1.5 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-xs transition"
            />
          </div>
        </div>

        {/* Dynamic Card Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[350px] overflow-y-auto pr-1">
          {sortedGridItems.length === 0 ? (
            <div className="col-span-full py-8 text-center text-xs text-muted-foreground">
              No currencies found matching your search.
            </div>
          ) : (
            sortedGridItems.map((item) => {
              const rateVal = rates[item.code];
              const isFav = favorites.includes(item.code);
              return (
                <div
                  key={item.code}
                  className={`p-3.5 rounded-xl border flex items-center justify-between transition-all group relative ${
                    isFav 
                      ? 'bg-indigo-50/20 border-indigo-200/50 dark:bg-indigo-950/10 dark:border-indigo-900/30' 
                      : 'bg-card/40 border-border/60 hover:border-border hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{item.flag}</span>
                    <div className="flex flex-col">
                      <span className="font-bold text-xs flex items-center gap-1.5">
                        {item.code}
                        {isFav && <Star className="h-3 w-3 fill-amber-400 text-amber-400" />}
                      </span>
                      <span className="text-[10px] text-muted-foreground truncate max-w-[130px]" title={item.name}>
                        {item.name}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-foreground text-right">
                      {rateVal !== undefined 
                        ? rateVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 5 }) 
                        : <RefreshCw className="h-3.5 w-3.5 animate-spin opacity-50" />}
                    </span>
                    <button
                      onClick={() => toggleFavorite(item.code)}
                      className="p-1 rounded opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity hover:bg-secondary cursor-pointer"
                      title={isFav ? "Remove favorite" : "Mark favorite"}
                    >
                      <Star className={`h-3.5 w-3.5 ${isFav ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
