'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { api, ICalculation, ICurrencyConversion } from '../../services/api';
import { useToast } from '../providers';
import { 
  Calculator, 
  Globe, 
  Search, 
  Trash2, 
  Download, 
  FileText, 
  ChevronLeft, 
  ChevronRight,
  ArrowUpDown,
  RefreshCw
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function HistoryPage() {
  const [activeTab, setActiveTab] = useState<'calc' | 'curr'>('calc');
  
  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [limit, setLimit] = useState(10);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [loading, setLoading] = useState(false);

  // Data logs
  const [calculations, setCalculations] = useState<ICalculation[]>([]);
  const [conversions, setConversions] = useState<ICurrencyConversion[]>([]);
  const { showToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'calc') {
        const res = await api.getCalculations({
          page,
          limit,
          search: searchQuery,
          sort: sortField,
          order: sortOrder,
        });
        setCalculations(res.data || []);
        setTotalPages(res.meta?.totalPages || 1);
      } else {
        const res = await api.getCurrencyHistory({
          page,
          limit,
          search: searchQuery,
          sort: sortField,
          order: sortOrder,
        });
        setConversions(res.data || []);
        setTotalPages(res.meta?.totalPages || 1);
      }
    } catch (err: any) {
      showToast(`Error fetching records: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab, page, limit, sortField, sortOrder]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadData();
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
    setPage(1);
  };

  const handleDelete = async (id: string) => {
    try {
      if (activeTab === 'calc') {
        await api.deleteCalculation(id);
        setCalculations(prev => prev.filter(c => c._id !== id));
      } else {
        await api.deleteConversion(id);
        setConversions(prev => prev.filter(c => c._id !== id));
      }
      showToast('Record deleted successfully', 'success');
      loadData();
    } catch (err: any) {
      showToast(`Delete failed: ${err.message}`, 'error');
    }
  };

  // CSV Export Trigger
  const handleExportCsv = () => {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
    const route = activeTab === 'calc' ? '/calculations/export/csv' : '/currency/export/csv';
    window.open(`${backendUrl}${route}`, '_blank');
    showToast('Initiating CSV export...', 'info');
  };

  // Local PDF Export Builder
  const handleExportPdf = () => {
    const doc = new jsPDF();
    const timestamp = new Date().toLocaleString();

    if (activeTab === 'calc') {
      doc.text('Global Currency Calculator - Calculations Logs', 14, 15);
      doc.setFontSize(9);
      doc.text(`Generated: ${timestamp}`, 14, 20);

      const tableRows = calculations.map((c, i) => [
        i + 1,
        c.expression,
        c.result,
        c.userIp || 'N/A',
        new Date(c.createdAt).toLocaleString(),
      ]);

      autoTable(doc, {
        head: [['#', 'Equation Expression', 'Calculation Result', 'Origin IP', 'Date & Time']],
        body: tableRows,
        startY: 25,
      });

      doc.save('calculations_history.pdf');
    } else {
      doc.text('Global Currency Calculator - Currency Conversion Logs', 14, 15);
      doc.setFontSize(9);
      doc.text(`Generated: ${timestamp}`, 14, 20);

      const tableRows = conversions.map((c, i) => [
        i + 1,
        c.baseCurrency,
        c.targetCurrency,
        c.exchangeRate.toFixed(4),
        c.amount,
        c.convertedAmount.toFixed(2),
        new Date(c.createdAt).toLocaleString(),
      ]);

      autoTable(doc, {
        head: [['#', 'Base', 'Target', 'Exchange Rate', 'Input Amount', 'Converted Result', 'Timestamp']],
        body: tableRows,
        startY: 25,
      });

      doc.save('currency_conversion_history.pdf');
    }
    showToast('PDF downloaded successfully!', 'success');
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 max-w-6xl mx-auto">
        
        {/* Toggle headers and Export options */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/40 pb-4">
          <div className="grid grid-cols-2 p-1 bg-secondary/40 rounded-xl border border-border/40 w-full md:w-80">
            <button
              onClick={() => { setActiveTab('calc'); setPage(1); setSearchQuery(''); }}
              className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeTab === 'calc' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Calculator className="h-4 w-4" />
              Calculations
            </button>
            <button
              onClick={() => { setActiveTab('curr'); setPage(1); setSearchQuery(''); }}
              className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                activeTab === 'curr' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Globe className="h-4 w-4" />
              Conversions
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCsv}
              className="px-4 py-2 rounded-lg border border-border/40 bg-card hover:bg-secondary text-xs font-semibold text-muted-foreground hover:text-foreground transition cursor-pointer flex items-center gap-1.5 shadow-sm"
              title="Download CSV"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <button
              onClick={handleExportPdf}
              className="px-4 py-2 rounded-lg border border-border/40 bg-card hover:bg-secondary text-xs font-semibold text-muted-foreground hover:text-foreground transition cursor-pointer flex items-center gap-1.5 shadow-sm"
              title="Download PDF"
            >
              <FileText className="h-4 w-4" />
              Export PDF
            </button>
          </div>
        </div>

        {/* Searching and Pagination controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <form onSubmit={handleSearch} className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={activeTab === 'calc' ? "Search expression or result..." : "Search base or target currency..."}
              className="w-full pl-10 pr-20 py-2.5 rounded-lg border border-border bg-background focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-xs font-medium transition"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 px-3 py-1 bg-primary text-primary-foreground rounded text-[10px] font-semibold cursor-pointer"
            >
              Search
            </button>
          </form>

          <div className="flex items-center gap-3 ml-auto text-xs">
            <span className="text-muted-foreground">Rows per page:</span>
            <select
              value={limit}
              onChange={(e) => { setLimit(parseInt(e.target.value)); setPage(1); }}
              className="px-2 py-1 rounded border border-border bg-background outline-none transition cursor-pointer"
            >
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
            </select>
          </div>
        </div>

        {/* Calculations Log Table */}
        {activeTab === 'calc' ? (
          <div className="glass-card rounded-2xl overflow-hidden border border-border/40">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-secondary/40 border-b border-border/40 text-muted-foreground uppercase font-semibold">
                  <tr>
                    <th className="p-4 w-12 text-center">#</th>
                    <th className="p-4 cursor-pointer hover:text-foreground transition" onClick={() => handleSort('expression')}>
                      <span className="flex items-center gap-1.5">Equation <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="p-4 cursor-pointer hover:text-foreground transition" onClick={() => handleSort('result')}>
                      <span className="flex items-center gap-1.5">Result <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="p-4">Origin IP</th>
                    <th className="p-4 cursor-pointer hover:text-foreground transition" onClick={() => handleSort('createdAt')}>
                      <span className="flex items-center gap-1.5">Date Created <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="p-4 w-20 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-muted-foreground">
                        <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" /> Loading records...
                      </td>
                    </tr>
                  ) : calculations.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-muted-foreground">
                        No calculation logs found.
                      </td>
                    </tr>
                  ) : (
                    calculations.map((calc, idx) => (
                      <tr key={calc._id} className="hover:bg-secondary/10 transition">
                        <td className="p-4 text-center font-mono text-muted-foreground">{(page - 1) * limit + idx + 1}</td>
                        <td className="p-4 font-mono font-medium max-w-[200px] truncate" title={calc.expression}>{calc.expression}</td>
                        <td className="p-4 font-mono font-bold text-primary">{calc.result}</td>
                        <td className="p-4 text-muted-foreground font-mono">{calc.userIp || 'N/A'}</td>
                        <td className="p-4 text-muted-foreground">{new Date(calc.createdAt).toLocaleString()}</td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleDelete(calc._id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded transition cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          /* Currency Conversion Table */
          <div className="glass-card rounded-2xl overflow-hidden border border-border/40">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-secondary/40 border-b border-border/40 text-muted-foreground uppercase font-semibold">
                  <tr>
                    <th className="p-4 w-12 text-center">#</th>
                    <th className="p-4 cursor-pointer hover:text-foreground transition" onClick={() => handleSort('baseCurrency')}>
                      <span className="flex items-center gap-1.5">From <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="p-4 cursor-pointer hover:text-foreground transition" onClick={() => handleSort('targetCurrency')}>
                      <span className="flex items-center gap-1.5">To <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="p-4">Exchange Rate</th>
                    <th className="p-4">Input Amount</th>
                    <th className="p-4">Converted Value</th>
                    <th className="p-4 cursor-pointer hover:text-foreground transition" onClick={() => handleSort('createdAt')}>
                      <span className="flex items-center gap-1.5">Date Created <ArrowUpDown className="h-3 w-3" /></span>
                    </th>
                    <th className="p-4 w-20 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30">
                  {loading ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-muted-foreground">
                        <RefreshCw className="h-5 w-5 animate-spin mx-auto mb-2 text-primary" /> Loading records...
                      </td>
                    </tr>
                  ) : conversions.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="p-8 text-center text-muted-foreground">
                        No currency conversions found.
                      </td>
                    </tr>
                  ) : (
                    conversions.map((conv, idx) => (
                      <tr key={conv._id} className="hover:bg-secondary/10 transition">
                        <td className="p-4 text-center font-mono text-muted-foreground">{(page - 1) * limit + idx + 1}</td>
                        <td className="p-4 font-bold">{conv.baseCurrency}</td>
                        <td className="p-4 font-bold">{conv.targetCurrency}</td>
                        <td className="p-4 font-mono text-muted-foreground">{conv.exchangeRate.toFixed(4)}</td>
                        <td className="p-4 font-mono">{conv.amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                        <td className="p-4 font-mono font-bold text-primary">
                          {conv.convertedAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </td>
                        <td className="p-4 text-muted-foreground">{new Date(conv.createdAt).toLocaleString()}</td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleDelete(conv._id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded transition cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Dynamic Pagination Display */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 text-xs font-semibold text-muted-foreground">
            <span>Page {page} of {totalPages}</span>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(p => Math.max(p - 1, 1))}
                className="p-2 border border-border/40 bg-card rounded-lg hover:bg-secondary transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(p => Math.min(p + 1, totalPages))}
                className="p-2 border border-border/40 bg-card rounded-lg hover:bg-secondary transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}
