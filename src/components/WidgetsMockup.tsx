import React from 'react';
import { Sparkles, Calendar, Smartphone, Wallet, Activity } from 'lucide-react';
import { Transaction, BudgetConfig } from '../types';

interface WidgetsMockupProps {
  transactions: Transaction[];
  budgetConfig: BudgetConfig;
  onLaunchApp: () => void;
  isDark: boolean;
}

export const WidgetsMockup: React.FC<WidgetsMockupProps> = ({
  transactions,
  budgetConfig,
  onLaunchApp,
  isDark
}) => {
  // Calculations
  const income = budgetConfig.monthlyIncome;
  const totalSpent = transactions.reduce((acc, curr) => acc + curr.amount, 0);
  const remainingMoney = income - totalSpent;
  const todayStr = new Date().toISOString().split('T')[0];
  const todaySpend = transactions
    .filter((tx) => tx.date === todayStr)
    .reduce((acc, curr) => acc + curr.amount, 0);

  const fixedExpensesTotal = 
    budgetConfig.fixedExpenses.rent + 
    budgetConfig.fixedExpenses.bills + 
    budgetConfig.fixedExpenses.emi + 
    budgetConfig.fixedExpenses.subscriptions;

  const daysInMonth = 30;
  const today = new Date().getDate();
  const daysRemaining = Math.max(1, daysInMonth - today + 1);
  const leftForVariable = Math.max(0, income - fixedExpensesTotal - totalSpent);
  const safeDailySpend = Math.round(leftForVariable / daysRemaining);

  return (
    <div className="absolute inset-0 flex flex-col justify-between p-6 overflow-y-auto select-none"
      style={{
        backgroundImage: isDark
          ? 'radial-gradient(circle at top, #1e1b4b 0%, #020617 100%)'
          : 'radial-gradient(circle at top, #e0e7ff 0%, #f8fafc 100%)',
      }}
    >
      {/* HEADER SECTION: Simulated iOS Home Screen Grid */}
      <div className="space-y-6 pt-6">
        <div className="text-center">
          <span className={`text-[10px] uppercase font-bold tracking-widest ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
            Simulated iOS Widgets
          </span>
          <h2 className={`text-lg font-bold mt-0.5 ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>iOS HomeScreen Integration</h2>
        </div>

        {/* 1. SMALL WIDGET (Today Spending) */}
        <div className="grid grid-cols-2 gap-4">
          {/* Today Spend Small Widget (2x2 grid unit) */}
          <div className={`p-3.5 rounded-2xl border aspect-square flex flex-col justify-between shadow-lg relative overflow-hidden ${
            isDark ? 'bg-zinc-900/90 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900 shadow'
          }`}>
            <div className="flex justify-between items-center text-rose-500">
              <span className="text-[9px] font-bold uppercase tracking-wide">Today</span>
              <Activity className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <h3 className="text-2xl font-black font-sans leading-none">
                ₹{todaySpend}
              </h3>
              <p className="text-[9px] text-zinc-500 mt-1 font-semibold block leading-none">Spent Today</p>
            </div>
            <div className="h-1 bg-zinc-800/40 rounded-full overflow-hidden">
              <div 
                className="h-full bg-rose-500" 
                style={{ width: `${Math.min(100, (todaySpend / Math.max(1, safeDailySpend)) * 100)}%` }}
              ></div>
            </div>
          </div>

          {/* Quick Launch App Icon Block */}
          <div className="flex flex-col items-center justify-center space-y-2.5">
            <button
              id="btn-widget-launch"
              onClick={onLaunchApp}
              className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-500 hover:scale-105 active:scale-95 text-white flex items-center justify-center shadow-xl transition-all border border-indigo-400/25"
            >
              <Smartphone className="w-8 h-8" />
            </button>
            <span className={`text-[10px] font-bold ${isDark ? 'text-zinc-300' : 'text-zinc-600'}`}>Trackify</span>
          </div>
        </div>

        {/* 2. MEDIUM WIDGET (Budget Status) */}
        <div className={`p-4 rounded-3xl border shadow-lg space-y-3 relative overflow-hidden ${
          isDark ? 'bg-zinc-900/90 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900 shadow'
        }`}>
          <div className="flex justify-between items-center text-indigo-400">
            <span className="text-[9px] font-bold uppercase tracking-wide">Budget Status • Live</span>
            <Wallet className="w-4 h-4" />
          </div>

          <div className="grid grid-cols-2 gap-4 items-center pt-1.5">
            <div>
              <h3 className="text-2xl font-black text-indigo-400 font-sans tracking-tight">₹{safeDailySpend}</h3>
              <p className="text-[9px] text-zinc-500 font-semibold block mt-0.5 leading-none">Safe Daily Limit</p>
            </div>

            <div className="text-[10px] space-y-1 font-semibold text-zinc-400">
              <div className="flex justify-between">
                <span>Income:</span>
                <span className="text-emerald-500">₹{income.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Usage:</span>
                <span className="text-rose-500">₹{totalSpent.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3. LARGE WIDGET (Monthly Overview) */}
        <div className={`p-4 rounded-3xl border shadow-lg space-y-4 ${
          isDark ? 'bg-zinc-900/90 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900 shadow'
        }`}>
          <div className="flex justify-between items-center">
            <span className="text-[9px] font-bold uppercase tracking-wide text-zinc-400">Monthly Run Rate</span>
            <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
          </div>

          <div className="grid grid-cols-3 gap-2 py-1">
            <div>
              <span className="text-[9px] text-zinc-500 block">Logged</span>
              <span className="text-sm font-black font-sans text-rose-500">₹{totalSpent.toLocaleString('en-IN')}</span>
            </div>
            <div>
              <span className="text-[9px] text-zinc-500 block">Remaining</span>
              <span className="text-sm font-black font-sans text-emerald-400">₹{remainingMoney.toLocaleString('en-IN')}</span>
            </div>
            <div>
              <span className="text-[9px] text-zinc-500 block">Health</span>
              <span className="text-sm font-black font-sans text-indigo-400">
                {Math.max(10, Math.min(100, Math.round((remainingMoney / income) * 100)))}%
              </span>
            </div>
          </div>

          <div className="space-y-1.5 pt-1.5 border-t border-zinc-800/20">
            <div className="flex justify-between text-[9px] text-zinc-400 font-bold">
              <span>Goal Progress</span>
              <span>{Math.round((totalSpent / income) * 100)}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-zinc-800/40 overflow-hidden">
              <div className="h-full bg-indigo-500" style={{ width: `${Math.min(100, (totalSpent / income) * 100)}%` }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM ACTION */}
      <button
        id="btn-widgets-launch-app"
        onClick={onLaunchApp}
        className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow shadow-indigo-600/35 active:scale-95 transition-all text-center"
      >
        Tap Widget to Launch Trackify
      </button>
    </div>
  );
};
