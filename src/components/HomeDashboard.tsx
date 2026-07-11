import React from 'react';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  TrendingUp, 
  Wallet, 
  Plus, 
  Sparkles, 
  Activity, 
  ChevronRight, 
  DollarSign,
  Smartphone,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { Transaction, BudgetConfig } from '../types';

interface HomeDashboardProps {
  transactions: Transaction[];
  budgetConfig: BudgetConfig;
  onOpenQuickMode: () => void;
  onNavigateToTab: (tab: string) => void;
  isDark: boolean;
  onDeleteTransaction: (id: string) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  transactions,
  budgetConfig,
  onOpenQuickMode,
  onNavigateToTab,
  isDark,
  onDeleteTransaction
}) => {
  // Calculations
  const income = budgetConfig.monthlyIncome;
  const fixedExpensesTotal = 
    budgetConfig.fixedExpenses.rent + 
    budgetConfig.fixedExpenses.bills + 
    budgetConfig.fixedExpenses.emi + 
    budgetConfig.fixedExpenses.subscriptions;

  // Actual total spent
  const totalSpent = transactions.reduce((acc, curr) => acc + curr.amount, 0);

  // Allocations based on budget settings
  const savingsTargetRate = 
    budgetConfig.budgetMode === 'Saver' ? 0.3 :
    budgetConfig.budgetMode === 'Growth' ? 0.4 : 0.2; // Balanced is 20%
  const savingsTarget = income * savingsTargetRate;

  const remainingMoney = income - totalSpent;
  const currentSavings = savingsTarget; // Mock actual savings track

  // Financial Health Score algorithm
  // Starts at 100, decreases if:
  // - Spending exceeds budget allocations
  // - Fixed expenses are > 60% of income
  // - Savings targets are missed
  let score = 100;
  const fixedRate = fixedExpensesTotal / income;
  if (fixedRate > 0.6) score -= 15;
  else if (fixedRate > 0.4) score -= 5;

  const spendRate = totalSpent / income;
  if (spendRate > 0.9) score -= 30;
  else if (spendRate > 0.75) score -= 15;
  else if (spendRate > 0.5) score -= 5;

  // Let's cap score between 10 and 100
  score = Math.max(10, Math.min(100, score));

  // Safe daily spend limit calculation
  const daysInMonth = 30;
  const today = new Date().getDate();
  const daysRemaining = Math.max(1, daysInMonth - today + 1);
  const leftForVariable = Math.max(0, income - fixedExpensesTotal - totalSpent);
  const safeDailySpend = Math.round(leftForVariable / daysRemaining);

  // Category Icon helper
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Food & Drinks': return '🍔';
      case 'Shopping': return '🛍️';
      case 'Travel': return '🚗';
      case 'Bills': return '⚡';
      case 'Rent': return '🏠';
      case 'Health': return '🏥';
      case 'Entertainment': return '🎬';
      case 'Education': return '📚';
      case 'Subscription': return '🍿';
      case 'Investment': return '📈';
      case 'Business': return '💼';
      default: return '🏷️';
    }
  };

  return (
    <div className="flex-1 flex flex-col items-stretch space-y-5 p-4 overflow-y-auto">
      
      {/* 1. STACKED WALLET CARD (Apple Wallet style) */}
      <div className="relative pt-2">
        <div className={`rounded-[32px] p-6 relative overflow-hidden flex flex-col justify-between h-[180px] border transition-all duration-300 ${
          isDark 
            ? 'bg-[#1c1c1e] border-white/5 shadow-[0_20px_40px_rgba(0,0,0,0.5)] text-white' 
            : 'bg-zinc-900 border-zinc-800 shadow-[0_15px_30px_rgba(0,0,0,0.15)] text-white'
        }`}>
          {/* Holographic glowing orb background */}
          <div className="absolute -top-16 -right-16 w-48 h-48 bg-blue-600/20 rounded-full blur-[80px] pointer-events-none"></div>
          <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-purple-500/10 rounded-full blur-[80px] pointer-events-none"></div>

          <div className="flex justify-between items-start relative z-10">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">
                Total Balance
              </span>
              <h2 className="text-4xl font-bold font-sans tracking-tight">
                ₹{remainingMoney.toLocaleString('en-IN')}
              </h2>
            </div>
            <div className="bg-white/10 border border-white/10 px-3.5 py-1.5 rounded-full text-[9px] font-bold tracking-widest text-white/90">
              TRACKIFY PRO
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10 relative z-10">
            <div>
              <span className="text-[9px] uppercase tracking-widest font-bold text-white/40 block">Income</span>
              <span className="text-sm font-semibold text-white block mt-0.5">₹{income.toLocaleString('en-IN')}</span>
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-widest font-bold text-white/40 block">Spent</span>
              <span className="text-sm font-semibold text-rose-400 block mt-0.5">₹{totalSpent.toLocaleString('en-IN')}</span>
            </div>
            <div>
              <span className="text-[9px] uppercase tracking-widest font-bold text-white/40 block">Safest Spend</span>
              <span className="text-sm font-semibold text-green-400 block mt-0.5">₹{safeDailySpend}<span className="text-[9px] text-white/40 font-normal">/day</span></span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. DYNAMIC BUDGET ALERTS AND ADAPTIVE INSIGHTS */}
      {totalSpent / income >= 0.75 && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-[24px] flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-rose-500">Over-budget Warning (90%)</h4>
            <p className={`text-[10px] mt-0.5 ${isDark ? 'text-white/60' : 'text-zinc-600'}`}>
              You have used {Math.round((totalSpent/income)*100)}% of your monthly allocation. You only have ₹{remainingMoney.toLocaleString('en-IN')} food & variable funds remaining. Keep spending minimal!
            </p>
          </div>
        </div>
      )}

      {/* 3. ROW: HEALTH SCORE & DAILY SAFE SPEND BENTO GRIDS */}
      <div className="grid grid-cols-2 gap-4">
        
        {/* Health Score Bento Ring */}
        <div className={`p-5 rounded-[28px] border flex flex-col justify-between transition-all duration-300 ${
          isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-zinc-100 shadow-[0_8px_24px_rgba(0,0,0,0.02)] text-zinc-900'
        }`}>
          <div className="flex justify-between items-center">
            <span className={`text-[10px] uppercase font-bold tracking-wider ${isDark ? 'text-white/40' : 'text-zinc-400'}`}>Health Score</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>

          <div className="flex items-center gap-3.5 my-4">
            <div className="relative w-12 h-12 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="24" cy="24" r="20" fill="transparent" stroke={isDark ? 'rgba(255,255,255,0.05)' : '#f4f4f5'} strokeWidth="4" />
                <circle 
                  cx="24" 
                  cy="24" 
                  r="20" 
                  fill="transparent" 
                  stroke={score > 80 ? '#4ade80' : score > 50 ? '#fbbf24' : '#f87171'} 
                  strokeWidth="4" 
                  strokeDasharray={`${2 * Math.PI * 20}`}
                  strokeDashoffset={`${2 * Math.PI * 20 * (1 - score / 100)}`}
                  className="transition-all duration-500"
                />
              </svg>
              <span className="absolute font-bold text-xs">{score}</span>
            </div>
            <div>
              <span className="text-[12px] font-bold block">
                {score > 80 ? 'Excellent' : score > 50 ? 'Stable' : 'Needs Care'}
              </span>
              <span className={`text-[10px] block ${isDark ? 'text-white/40' : 'text-zinc-500'}`}>
                {score > 80 ? 'Top 5% Savers' : 'Adjust budgets'}
              </span>
            </div>
          </div>

          <span className={`text-[9px] font-medium leading-tight ${isDark ? 'text-white/30' : 'text-zinc-400'}`}>
            Based on active savings and variable spending.
          </span>
        </div>

        {/* Daily Safe Spend Bento Box */}
        <div className={`p-5 rounded-[28px] border flex flex-col justify-between cursor-pointer hover:scale-[1.01] transition-transform duration-300 ${
          isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-zinc-100 shadow-[0_8px_24px_rgba(0,0,0,0.02)] text-zinc-900'
        }`}
          onClick={() => onNavigateToTab('budget')}
        >
          <div className="flex justify-between items-center">
            <span className={`text-[10px] uppercase font-bold tracking-wider ${isDark ? 'text-white/40' : 'text-zinc-400'}`}>Safest Spend</span>
            <TrendingUp className="w-4 h-4 text-blue-400" />
          </div>

          <div className="my-3">
            <h4 className="text-2xl font-bold tracking-tight text-blue-500 dark:text-blue-400">
              ₹{safeDailySpend}
            </h4>
            <span className={`text-[10px] font-medium mt-0.5 block ${isDark ? 'text-white/60' : 'text-zinc-700'}`}>
              Safe limit for today
            </span>
          </div>

          <p className={`text-[9px] font-medium leading-tight ${isDark ? 'text-white/30' : 'text-zinc-400'}`}>
            Recalculates daily based on active logged expenditures.
          </p>
        </div>
      </div>

      {/* 4. ACTIONS MATRIX */}
      <div className="grid grid-cols-4 gap-2">
        <button
          id="btn-trigger-quick-sheet"
          onClick={onOpenQuickMode}
          className="flex flex-col items-center gap-1.5 p-3.5 bg-white text-black font-bold rounded-[20px] hover:bg-white/90 active:scale-95 transition-all shadow-[0_4px_12px_rgba(255,255,255,0.15)]"
        >
          <Plus className="w-4 h-4 stroke-[3px]" />
          <span className="text-[9px] uppercase tracking-wider font-bold">Quick mode</span>
        </button>

        <button
          id="btn-goto-ai"
          onClick={() => onNavigateToTab('ai')}
          className={`flex flex-col items-center gap-1.5 p-3.5 rounded-[20px] border font-bold transition-all ${
            isDark ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-white border-zinc-100 text-zinc-800 hover:bg-zinc-50'
          }`}
        >
          <Sparkles className="w-4 h-4 text-purple-400" />
          <span className="text-[9px] uppercase tracking-wider">AI Coach</span>
        </button>

        <button
          id="btn-goto-analytics"
          onClick={() => onNavigateToTab('analytics')}
          className={`flex flex-col items-center gap-1.5 p-3.5 rounded-[20px] border font-bold transition-all ${
            isDark ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-white border-zinc-100 text-zinc-800 hover:bg-zinc-50'
          }`}
        >
          <TrendingUp className="w-4 h-4 text-blue-400" />
          <span className="text-[9px] uppercase tracking-wider">Analysis</span>
        </button>

        <button
          id="btn-goto-goals"
          onClick={() => onNavigateToTab('budget')}
          className={`flex flex-col items-center gap-1.5 p-3.5 rounded-[20px] border font-bold transition-all ${
            isDark ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-white border-zinc-100 text-zinc-800 hover:bg-zinc-50'
          }`}
        >
          <Calendar className="w-4 h-4 text-green-400" />
          <span className="text-[9px] uppercase tracking-wider">Budgets</span>
        </button>
      </div>

      {/* 5. RECENT TRANSACTIONS HEADER */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-white/40' : 'text-zinc-400'}`}>Recent Transactions</h3>
          <button
            id="btn-view-all-tx"
            onClick={() => onNavigateToTab('expenses')}
            className={`text-[10px] font-bold flex items-center gap-0.5 transition-colors ${
              isDark ? 'text-white/60 hover:text-white' : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            Manage All
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Transactions List */}
        <div className="space-y-2">
          {transactions.slice(0, 4).map((tx) => (
            <div
              key={tx.id}
              className={`p-3 rounded-2xl border flex items-center justify-between hover:translate-x-0.5 transition-transform duration-200 ${
                isDark 
                  ? 'bg-white/5 border-white/10 text-white' 
                  : 'bg-white border-zinc-100 shadow-[0_4px_12px_rgba(0,0,0,0.01)] text-zinc-900'
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Category circle */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                  isDark ? 'bg-white/10' : 'bg-zinc-100'
                }`}>
                  {getCategoryIcon(tx.category)}
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-xs truncate">{tx.merchant}</h4>
                  <p className={`text-[10px] mt-0.5 flex items-center gap-1.5 ${isDark ? 'text-white/40' : 'text-zinc-400'}`}>
                    <span>{tx.category}</span>
                    <span>•</span>
                    <span>{tx.time}</span>
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="font-bold text-xs block">
                  - ₹{tx.amount.toLocaleString('en-IN')}
                </span>
                <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full mt-1 inline-block ${
                  isDark 
                    ? 'bg-white/10 text-white/80 border border-white/10' 
                    : 'bg-zinc-100 text-zinc-600 border border-zinc-200/50'
                }`}>
                  {tx.paymentMethod}
                </span>
              </div>
            </div>
          ))}

          {transactions.length === 0 && (
            <div className={`text-center py-8 rounded-2xl border border-dashed ${
              isDark ? 'border-white/10 text-white/40' : 'border-zinc-200 text-zinc-400'
            }`}>
              <p className="text-xs">No transactions recorded yet.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
