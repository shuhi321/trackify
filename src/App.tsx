import React, { useState, useEffect } from 'react';
import { 
  Home, 
  BookOpen, 
  Sparkles, 
  Target, 
  Menu, 
  ArrowLeft, 
  Lock, 
  Grid,
  FileSpreadsheet,
  Users,
  Calendar,
  Smartphone
} from 'lucide-react';
import { IPhoneFrame } from './components/IPhoneFrame';
import { LockScreen } from './components/LockScreen';
import { QuickModeSheet } from './components/QuickModeSheet';
import { HomeDashboard } from './components/HomeDashboard';
import { ExpenseTracker } from './components/ExpenseTracker';
import { AnalyticsSection } from './components/AnalyticsSection';
import { BudgetSettings } from './components/BudgetSettings';
import { BorrowLendSection } from './components/BorrowLendSection';
import { SubscriptionSection } from './components/SubscriptionSection';
import { ReportsSection } from './components/ReportsSection';
import { AssistantChat } from './components/AssistantChat';
import { WidgetsMockup } from './components/WidgetsMockup';
import { localDb } from './utils/localDb';
import { Transaction, BudgetConfig, BorrowLendItem, SubscriptionItem, SavingGoalItem } from './types';

export default function App() {
  // 1. Time / Clock string for iOS Status bars
  const [currentTimeStr, setCurrentTimeStr] = useState('09:41');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      let minutes = now.getMinutes();
      const minStr = minutes < 10 ? '0' + minutes : minutes.toString();
      const hrStr = hours < 10 ? '0' + hours : hours.toString();
      setCurrentTimeStr(`${hrStr}:${minStr}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 60000);
    return () => clearInterval(timer);
  }, []);

  // 2. Primary database structures (initialized from LocalDb)
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgetConfig, setBudgetConfig] = useState<BudgetConfig>({
    monthlyIncome: 70000,
    incomeType: 'Salary',
    savingsGoal: 'Balanced',
    budgetMode: 'Balanced',
    fixedExpenses: { rent: 15000, bills: 4000, emi: 5000, subscriptions: 1500 }
  });
  const [borrowLendItems, setBorrowLendItems] = useState<BorrowLendItem[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [savingGoals, setSavingGoals] = useState<SavingGoalItem[]>([]);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [isDark, setIsDark] = useState(true);
  const [isLocked, setIsLocked] = useState(true);

  // 3. Navigation & Mode states
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isWidgetHomeScreenMode, setIsWidgetHomeScreenMode] = useState(false);
  const [isQuickModeOpen, setIsQuickModeOpen] = useState(false);
  const [showToolsDrawer, setShowToolsDrawer] = useState(false);

  // Load database on mount
  useEffect(() => {
    setTransactions(localDb.getTransactions());
    setBudgetConfig(localDb.getBudget());
    setBorrowLendItems(localDb.getBorrowLend());
    setSubscriptions(localDb.getSubscriptions());
    setSavingGoals(localDb.getSavingGoals());
    setChatMessages(localDb.getChatMessages());
    setIsDark(localDb.getTheme());
    setIsLocked(localDb.getLockedState());
  }, []);

  // Save changes to database helpers
  const handleAddTransaction = (newTx: Transaction) => {
    const updated = [newTx, ...transactions];
    setTransactions(updated);
    localDb.saveTransactions(updated);
  };

  const handleEditTransaction = (updatedTx: Transaction) => {
    const updated = transactions.map((t) => (t.id === updatedTx.id ? updatedTx : t));
    setTransactions(updated);
    localDb.saveTransactions(updated);
  };

  const handleDeleteTransaction = (id: string) => {
    const updated = transactions.filter((t) => t.id !== id);
    setTransactions(updated);
    localDb.saveTransactions(updated);
  };

  const handleUpdateBudget = (newBudget: BudgetConfig) => {
    setBudgetConfig(newBudget);
    localDb.saveBudget(newBudget);
  };

  const handleUpdateBorrowLend = (newItems: BorrowLendItem[]) => {
    setBorrowLendItems(newItems);
    localDb.saveBorrowLend(newItems);
  };

  const handleUpdateSubscriptions = (newSubs: SubscriptionItem[]) => {
    setSubscriptions(newSubs);
    localDb.saveSubscriptions(newSubs);
  };

  const handleUpdateSavingGoals = (newGoals: SavingGoalItem[]) => {
    setSavingGoals(newGoals);
    localDb.saveSavingGoals(newGoals);
  };

  const handleUpdateChatMessages = (newMsgs: any[]) => {
    setChatMessages(newMsgs);
    localDb.saveChatMessages(newMsgs);
  };

  const handleSetTheme = (dark: boolean) => {
    setIsDark(dark);
    localDb.saveTheme(dark);
  };

  const handleSetLocked = (locked: boolean) => {
    setIsLocked(locked);
    localDb.saveLockedState(locked);
  };

  // Hardware Power Lock Trigger
  const handlePowerTap = () => {
    if (isLocked) {
      // Simulate Face ID prompt retry
      handleSetLocked(false);
    } else {
      // Re-lock
      handleSetLocked(true);
    }
  };

  // Triple Back Tap simulation
  const handleTripleTap = () => {
    if (isLocked) return; // Prevent quick mode on locked screen
    setIsQuickModeOpen(true);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans antialiased py-6 flex items-center justify-center">
      <IPhoneFrame
        isDark={isDark}
        setIsDark={handleSetTheme}
        onPowerTap={handlePowerTap}
        onTripleTap={handleTripleTap}
        isLocked={isLocked}
        currentTimeStr={currentTimeStr}
      >
        {isLocked ? (
          <LockScreen
            onUnlock={() => handleSetLocked(false)}
            correctPin="1234"
            isDark={isDark}
            currentTimeStr={currentTimeStr}
          />
        ) : isWidgetHomeScreenMode ? (
          <WidgetsMockup
            transactions={transactions}
            budgetConfig={budgetConfig}
            onLaunchApp={() => setIsWidgetHomeScreenMode(false)}
            isDark={isDark}
          />
        ) : (
          <div className="flex-1 flex flex-col items-stretch overflow-hidden relative">
            
            {/* APP HEADER BAR */}
            <div className={`px-6 py-3 border-b flex justify-between items-center shrink-0 mt-3 select-none ${
              isDark ? 'bg-zinc-950/80 border-zinc-900' : 'bg-white border-zinc-200'
            }`}>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black font-sans bg-gradient-to-r from-indigo-500 to-cyan-400 bg-clip-text text-transparent tracking-tighter">
                  Trackify
                </span>
                <span className={`text-[8px] font-extrabold px-1.5 py-0.5 rounded-full ${
                  isDark ? 'bg-zinc-900 text-zinc-400' : 'bg-zinc-100 text-zinc-600'
                }`}>
                  v1.2
                </span>
              </div>

              {/* Hardware / Quick mode buttons */}
              <div className="flex items-center gap-2">
                <button
                  id="btn-trigger-triple-tap-nav"
                  onClick={handleTripleTap}
                  title="Quick Payment Mode"
                  className={`p-1.5 rounded-lg border transition ${
                    isDark ? 'bg-zinc-900 border-zinc-800 text-indigo-400 hover:bg-zinc-800' : 'bg-zinc-50 border-zinc-200 text-indigo-600 hover:bg-zinc-100'
                  }`}
                >
                  ⚡
                </button>
                <button
                  id="btn-goto-ios-widgets"
                  onClick={() => setIsWidgetHomeScreenMode(true)}
                  title="iOS Home Screen & Widgets"
                  className={`p-1.5 rounded-lg border transition ${
                    isDark ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800' : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                  }`}
                >
                  <Grid className="w-3.5 h-3.5" />
                </button>
                <button
                  id="btn-lock-screen-app"
                  onClick={() => handleSetLocked(true)}
                  title="Lock Device"
                  className={`p-1.5 rounded-lg border transition ${
                    isDark ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:bg-zinc-800' : 'bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* TAB PORTAL CONTAINER */}
            <div className="flex-1 flex flex-col items-stretch overflow-hidden">
              {activeTab === 'dashboard' && (
                <HomeDashboard
                  transactions={transactions}
                  budgetConfig={budgetConfig}
                  onOpenQuickMode={() => setIsQuickModeOpen(true)}
                  onNavigateToTab={(tab) => {
                    setActiveTab(tab);
                    setShowToolsDrawer(false);
                  }}
                  isDark={isDark}
                  onDeleteTransaction={handleDeleteTransaction}
                />
              )}

              {activeTab === 'expenses' && (
                <ExpenseTracker
                  transactions={transactions}
                  onAddTransaction={handleAddTransaction}
                  onEditTransaction={handleEditTransaction}
                  onDeleteTransaction={handleDeleteTransaction}
                  isDark={isDark}
                />
              )}

              {activeTab === 'analytics' && (
                <AnalyticsSection
                  transactions={transactions}
                  isDark={isDark}
                />
              )}

              {activeTab === 'budget' && (
                <BudgetSettings
                  budgetConfig={budgetConfig}
                  onUpdateBudget={handleUpdateBudget}
                  savingGoals={savingGoals}
                  onUpdateSavingGoals={handleUpdateSavingGoals}
                  transactions={transactions}
                  isDark={isDark}
                />
              )}

              {activeTab === 'debts' && (
                <BorrowLendSection
                  borrowLendItems={borrowLendItems}
                  onUpdateBorrowLend={handleUpdateBorrowLend}
                  isDark={isDark}
                />
              )}

              {activeTab === 'subs' && (
                <SubscriptionSection
                  subscriptions={subscriptions}
                  onUpdateSubscriptions={handleUpdateSubscriptions}
                  isDark={isDark}
                />
              )}

              {activeTab === 'reports' && (
                <ReportsSection
                  transactions={transactions}
                  isDark={isDark}
                />
              )}

              {activeTab === 'ai' && (
                <AssistantChat
                  transactions={transactions}
                  budgetConfig={budgetConfig}
                  chatMessages={chatMessages}
                  onUpdateChatMessages={handleUpdateChatMessages}
                  isDark={isDark}
                />
              )}
            </div>

            {/* SUB-TOOLS EXTENDED MATRIX CHIPS (Drawer helper) */}
            {showToolsDrawer && (
              <div className={`absolute bottom-[60px] left-4 right-4 p-4 rounded-2xl border shadow-2xl animate-in slide-in-from-bottom-5 z-40 ${
                isDark ? 'bg-zinc-900 border-zinc-800 text-white' : 'bg-white border-zinc-200 text-zinc-900'
              }`}>
                <div className="flex justify-between items-center pb-2.5 border-b border-zinc-800/20">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-zinc-400">Additional Modules</span>
                  <button id="btn-close-tools" onClick={() => setShowToolsDrawer(false)} className="text-xs font-bold text-indigo-500">Done</button>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-3">
                  <button
                    id="btn-tool-debts"
                    onClick={() => {
                      setActiveTab('debts');
                      setShowToolsDrawer(false);
                    }}
                    className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 text-center transition ${
                      activeTab === 'debts' ? 'bg-indigo-600 text-white' : (isDark ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-50')
                    }`}
                  >
                    <Users className="w-4 h-4 text-emerald-400" />
                    <span className="text-[8px] font-bold">Debts & Loans</span>
                  </button>
                  <button
                    id="btn-tool-subs"
                    onClick={() => {
                      setActiveTab('subs');
                      setShowToolsDrawer(false);
                    }}
                    className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 text-center transition ${
                      activeTab === 'subs' ? 'bg-indigo-600 text-white' : (isDark ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-50')
                    }`}
                  >
                    <Calendar className="w-4 h-4 text-amber-400" />
                    <span className="text-[8px] font-bold">Subscriptions</span>
                  </button>
                  <button
                    id="btn-tool-reports"
                    onClick={() => {
                      setActiveTab('reports');
                      setShowToolsDrawer(false);
                    }}
                    className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 text-center transition ${
                      activeTab === 'reports' ? 'bg-indigo-600 text-white' : (isDark ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-50')
                    }`}
                  >
                    <FileSpreadsheet className="w-4 h-4 text-cyan-400" />
                    <span className="text-[8px] font-bold">Reports Export</span>
                  </button>
                </div>
              </div>
            )}

            {/* iOS STANDARD BOTTOM TAB BAR (One-Handed reachable) */}
            <div className={`h-[55px] border-t px-6 flex justify-between items-center shrink-0 select-none z-30 ${
              isDark ? 'bg-zinc-950/95 border-zinc-900' : 'bg-white/95 border-zinc-200'
            }`}>
              <button
                id="tab-home"
                onClick={() => {
                  setActiveTab('dashboard');
                  setShowToolsDrawer(false);
                }}
                className={`flex flex-col items-center gap-0.5 transition ${
                  activeTab === 'dashboard' ? 'text-indigo-400' : 'text-zinc-500 hover:text-zinc-400'
                }`}
              >
                <Home className="w-4 h-4" />
                <span className="text-[8px] font-black tracking-wide">Home</span>
              </button>

              <button
                id="tab-ledger"
                onClick={() => {
                  setActiveTab('expenses');
                  setShowToolsDrawer(false);
                }}
                className={`flex flex-col items-center gap-0.5 transition ${
                  activeTab === 'expenses' ? 'text-indigo-400' : 'text-zinc-500 hover:text-zinc-400'
                }`}
              >
                <BookOpen className="w-4 h-4" />
                <span className="text-[8px] font-black tracking-wide">Ledger</span>
              </button>

              <button
                id="tab-ai"
                onClick={() => {
                  setActiveTab('ai');
                  setShowToolsDrawer(false);
                }}
                className={`flex flex-col items-center gap-0.5 transition ${
                  activeTab === 'ai' ? 'text-indigo-400' : 'text-zinc-500 hover:text-zinc-400'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span className="text-[8px] font-black tracking-wide">AI Advisor</span>
              </button>

              <button
                id="tab-budget"
                onClick={() => {
                  setActiveTab('budget');
                  setShowToolsDrawer(false);
                }}
                className={`flex flex-col items-center gap-0.5 transition ${
                  activeTab === 'budget' ? 'text-indigo-400' : 'text-zinc-500 hover:text-zinc-400'
                }`}
              >
                <Target className="w-4 h-4" />
                <span className="text-[8px] font-black tracking-wide">Budgets</span>
              </button>

              <button
                id="tab-more"
                onClick={() => setShowToolsDrawer(!showToolsDrawer)}
                className={`flex flex-col items-center gap-0.5 transition ${
                  showToolsDrawer ? 'text-indigo-400 scale-105' : 'text-zinc-500 hover:text-zinc-400'
                }`}
              >
                <Menu className="w-4 h-4" />
                <span className="text-[8px] font-black tracking-wide">More</span>
              </button>
            </div>

            {/* QUICK MODE FULL HALF-HEIGHT SHEET */}
            <QuickModeSheet
              isOpen={isQuickModeOpen}
              onClose={() => setIsQuickModeOpen(false)}
              onAddTransaction={handleAddTransaction}
              isDark={isDark}
            />

          </div>
        )}
      </IPhoneFrame>
    </div>
  );
}
