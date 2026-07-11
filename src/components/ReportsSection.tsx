import React, { useState } from 'react';
import { Download, FileSpreadsheet, FileText, CheckCircle2, ChevronRight, Share2, Info } from 'lucide-react';
import { Transaction } from '../types';

interface ReportsSectionProps {
  transactions: Transaction[];
  isDark: boolean;
}

export const ReportsSection: React.FC<ReportsSectionProps> = ({
  transactions,
  isDark
}) => {
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  // CSV Generation & Real Download
  const handleExportCSV = () => {
    if (transactions.length === 0) return;

    // Header row
    const headers = ['ID', 'Amount', 'Merchant', 'Category', 'Payment Method', 'Payment App', 'Date', 'Time', 'Description', 'Status'];
    
    // Data rows
    const rows = transactions.map((tx) => [
      tx.id,
      tx.amount,
      `"${tx.merchant.replace(/"/g, '""')}"`,
      `"${tx.category.replace(/"/g, '""')}"`,
      tx.paymentMethod,
      tx.paymentApp || '',
      tx.date,
      tx.time,
      `"${(tx.description || '').replace(/"/g, '""')}"`,
      tx.status
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    
    // Create actual blob download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Trackify_Statement_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Notify user of export success
    setExportSuccess('CSV downloaded successfully!');
    setTimeout(() => {
      setExportSuccess(null);
    }, 4000);
  };

  const handleExportMockPDF = () => {
    setExportSuccess('PDF statement rendered successfully!');
    setTimeout(() => {
      setExportSuccess(null);
    }, 4000);
  };

  return (
    <div className="flex-1 flex flex-col items-stretch p-4 overflow-y-auto space-y-4">
      
      {/* HEADER */}
      <div>
        <h2 className="text-xl font-bold font-sans tracking-tight">Statements & Exports</h2>
        <p className={`text-[10px] uppercase font-bold tracking-widest ${isDark ? 'text-white/40' : 'text-zinc-500'}`}>
          Generate Digital Statements
        </p>
      </div>

      {/* EXPORT ALERT STATUS */}
      {exportSuccess && (
        <div className={`p-4 border rounded-[20px] flex items-center gap-2.5 animate-in fade-in duration-300 ${
          isDark ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-emerald-50 border-emerald-100 text-emerald-800'
        }`}>
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <p className="text-[10px] font-bold uppercase tracking-wider">{exportSuccess}</p>
        </div>
      )}

      {/* DATA SUMMARY INSIGHT */}
      <div className={`p-5 rounded-[28px] border transition-all duration-300 ${
        isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-zinc-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)] text-zinc-900'
      }`}>
        <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block mb-2">
          Active Ledger Summary
        </span>
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div>
            <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">Logged Transactions</span>
            <span className="text-lg font-bold font-sans">{transactions.length}</span>
          </div>
          <div>
            <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block mb-0.5">Total Ledger Weight</span>
            <span className="text-lg font-bold font-sans text-indigo-500">₹{transactions.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* THREE ACTION CARDS FOR PDF, EXCEL, AND CSV EXPORTS */}
      <div className="space-y-3.5">
        
        {/* CSV Excel Row */}
        <div
          id="btn-export-csv"
          onClick={handleExportCSV}
          className={`p-4 rounded-[24px] border flex items-center justify-between cursor-pointer transition-all duration-300 active:scale-98 ${
            isDark 
              ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' 
              : 'bg-white border-zinc-100 hover:border-zinc-200 text-zinc-900 shadow-[0_4px_12px_rgba(0,0,0,0.01)]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl transition ${isDark ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-600'}`}>
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs">Download CSV Statement</h4>
              <p className="text-[9px] text-zinc-400 mt-1">Excel-compatible spreadsheet containing all transactions.</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-zinc-500" />
        </div>

        {/* PDF Document Row */}
        <div
          id="btn-export-pdf"
          onClick={handleExportMockPDF}
          className={`p-4 rounded-[24px] border flex items-center justify-between cursor-pointer transition-all duration-300 active:scale-98 ${
            isDark 
              ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' 
              : 'bg-white border-zinc-100 hover:border-zinc-200 text-zinc-900 shadow-[0_4px_12px_rgba(0,0,0,0.01)]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl transition ${isDark ? 'bg-rose-500/10 text-rose-400' : 'bg-rose-50 text-rose-600'}`}>
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs">Generate PDF Report</h4>
              <p className="text-[9px] text-zinc-400 mt-1">Clean visual transaction summary with analytics graphics.</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-zinc-500" />
        </div>

        {/* Direct Apple AirDrop / Share Mock */}
        <div
          id="btn-share-airdrop"
          onClick={() => {
            setExportSuccess('AirDrop / Share sheet initialized!');
            setTimeout(() => {
              setExportSuccess(null);
            }, 3000);
          }}
          className={`p-4 rounded-[24px] border flex items-center justify-between cursor-pointer transition-all duration-300 active:scale-98 ${
            isDark 
              ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' 
              : 'bg-white border-zinc-100 hover:border-zinc-200 text-zinc-900 shadow-[0_4px_12px_rgba(0,0,0,0.01)]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-xl transition ${isDark ? 'bg-indigo-500/10 text-indigo-400' : 'bg-indigo-50 text-indigo-600'}`}>
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs">iOS AirDrop & Share Sheet</h4>
              <p className="text-[9px] text-zinc-400 mt-1">Wirelessly share statements with contacts nearby.</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-zinc-500" />
        </div>

      </div>

      {/* DISCLOSURE STATEMENT */}
      <div className={`p-4 rounded-[20px] flex items-start gap-3 transition ${
        isDark ? 'bg-white/5 text-zinc-400' : 'bg-zinc-50 text-zinc-600'
      }`}>
        <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
        <p className="text-[9px] leading-relaxed">
          <strong>Security Promise:</strong> All statements are compiled in your localized offline sandbox. Trackify NEVER sends bank credentials or transaction raw details to remote databases without your consent.
        </p>
      </div>

    </div>
  );
};
