import React, { useState } from 'react';
import { 
  PiggyBank, 
  Settings2, 
  Sparkles, 
  TrendingUp, 
  TrendingDown, 
  Target, 
  Compass, 
  Check, 
  ArrowRight,
  HelpCircle
} from 'lucide-react';
import { BudgetConfig, SavingGoalItem, Transaction } from '../types';

interface BudgetSettingsProps {
  budgetConfig: BudgetConfig;
  onUpdateBudget: (config: BudgetConfig) => void;
  savingGoals: SavingGoalItem[];
  onUpdateSavingGoals: (goals: SavingGoalItem[]) => void;
  transactions: Transaction[];
  isDark: boolean;
}

export const BudgetSettings: React.FC<BudgetSettingsProps> = ({
  budgetConfig,
  onUpdateBudget,
  savingGoals,
  onUpdateSavingGoals,
  transactions,
  isDark
}) => {
  const [showConfig, setShowConfig] = useState(false);

  // Editable config states
  const [income, setIncome] = useState(budgetConfig.monthlyIncome);
  const [incomeType, setIncomeType] = useState(budgetConfig.incomeType);
  const [savingsGoalLevel, setSavingsGoalLevel] = useState(budgetConfig.savingsGoal);
  const [budgetMode, setBudgetMode] = useState(budgetConfig.budgetMode);
  
  // Fixed expenses states
  const [rent, setRent] = useState(budgetConfig.fixedExpenses.rent);
  const [bills, setBills] = useState(budgetConfig.fixedExpenses.bills);
  const [emi, setEmi] = useState(budgetConfig.fixedExpenses.emi);
  const [subscriptions, setSubscriptions] = useState(budgetConfig.fixedExpenses.subscriptions);

  // Contribution State for goals
  const [contribGoalId, setContribGoalId] = useState<string | null>(null);
  const [contribAmount, setContribAmount] = useState('');

  // Save budget configuration
  const handleSaveConfig = () => {
    const updated: BudgetConfig = {
      monthlyIncome: Number(income),
      incomeType,
      savingsGoal: savingsGoalLevel,
      budgetMode,
      fixedExpenses: {
        rent: Number(rent),
        bills: Number(bills),
        emi: Number(emi),
        subscriptions: Number(subscriptions)
      }
    };
    onUpdateBudget(updated);
    setShowConfig(false);
  };

  // Math variables
  const fixedTotal = rent + bills + emi + subscriptions;
  const availableMoney = Math.max(0, income - fixedTotal);

  // Dynamic formula allocations: Needs, Wants, Savings rates based on budgetMode
  const allocations = 
    budgetMode === 'Saver' ? { needs: 0.5, wants: 0.2, savings: 0.3 } :
    budgetMode === 'Growth' ? { needs: 0.4, wants: 0.2, savings: 0.4 } :
    { needs: 0.5, wants: 0.3, savings: 0.2 }; // Balanced

  const needsAllocation = availableMoney * allocations.needs;
  const wantsAllocation = availableMoney * allocations.wants;
  const savingsAllocation = availableMoney * allocations.savings;

  // Active spent checks
  const totalSpent = transactions.reduce((acc, curr) => acc + curr.amount, 0);

  // Predictions tool
  const currentDay = new Date().getDate();
  const daysInMonth = 30;
  const spendingSpeedRate = totalSpent / Math.max(1, currentDay);
  const monthEndPrediction = Math.round(spendingSpeedRate * daysInMonth);

  // Contributions to goals handler
  const handleContribute = (goalId: string) => {
    setContribGoalId(goalId);
    setContribAmount('');
  };

  const handleSaveContribution = () => {
    const amt = parseFloat(contribAmount);
    if (isNaN(amt) || amt <= 0) return;

    const updatedGoals = savingGoals.map((g) => {
      if (g.id === contribGoalId) {
        return {
          ...g,
          savedAmount: Math.min(g.targetAmount, g.savedAmount + amt)
        };
      }
      return g;
    });

    onUpdateSavingGoals(updatedGoals);
    setContribGoalId(null);
  };

  return (
    <div className="flex-1 flex flex-col items-stretch p-4 overflow-y-auto space-y-5">
      
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold font-sans tracking-tight">Budgets & Targets</h2>
          <p className={`text-[10px] uppercase font-bold tracking-widest ${isDark ? 'text-white/40' : 'text-zinc-500'}`}>
            Trackify Adaptive Budget Engine
          </p>
        </div>
        <button
          id="btn-toggle-budget-config"
          onClick={() => setShowConfig(!showConfig)}
          className={`px-3.5 py-2.5 rounded-[16px] border flex items-center gap-1.5 text-xs font-bold transition-all duration-300 active:scale-95 ${
            showConfig 
              ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
              : (isDark ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-white border-zinc-100 shadow-[0_4px_12px_rgba(0,0,0,0.01)] text-zinc-700 hover:bg-zinc-50')
          }`}
        >
          <Settings2 className="w-4 h-4" />
          {showConfig ? 'Close Setup' : 'Setup Profile'}
        </button>
      </div>

      {/* SETUP / CONFIG DRAWER */}
      {showConfig && (
        <div className={`p-5 rounded-[28px] border space-y-4 shadow-[0_12px_36px_rgba(0,0,0,0.15)] relative transition-all duration-300 ${
          isDark ? 'bg-[#1c1c1e] border-white/10 text-white' : 'bg-white border-zinc-200 text-zinc-900 shadow-[0_8px_30px_rgba(0,0,0,0.04)]'
        }`}>
          <h3 className="font-bold text-xs uppercase tracking-wider text-zinc-400 flex items-center gap-1.5 pb-2 border-b border-white/5">
            <PiggyBank className="w-4 h-4" />
            Personalized Budget Setup
          </h3>

          <div className="space-y-4">
            {/* Income */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Monthly Income (₹)</label>
                <input
                  type="number"
                  id="inp-setup-income"
                  value={income}
                  onChange={(e) => setIncome(Number(e.target.value))}
                  className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none transition ${
                    isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                  }`}
                />
              </div>
              <div>
                <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Income Source</label>
                <div className="relative">
                  <select
                    id="sel-setup-source"
                    value={incomeType}
                    onChange={(e) => setIncomeType(e.target.value as any)}
                    className={`w-full p-2.5 pr-8 text-xs rounded-xl border appearance-none focus:outline-none transition ${
                      isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                    }`}
                  >
                    <option value="Salary">Salary</option>
                    <option value="Business">Business</option>
                    <option value="Freelance">Freelance</option>
                    <option value="Student Allowance">Student</option>
                  </select>
                  <HelpCircle className="w-3.5 h-3.5 absolute right-2.5 top-3.5 text-zinc-500 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Savings Goal & Budget Mode */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Savings Level</label>
                <div className="relative">
                  <select
                    id="sel-setup-savings-goal"
                    value={savingsGoalLevel}
                    onChange={(e) => setSavingsGoalLevel(e.target.value as any)}
                    className={`w-full p-2.5 pr-8 text-xs rounded-xl border appearance-none focus:outline-none transition ${
                      isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                    }`}
                  >
                    <option value="Low">Low (10%)</option>
                    <option value="Balanced">Balanced (20%)</option>
                    <option value="Aggressive">Aggressive (40%)</option>
                  </select>
                  <HelpCircle className="w-3.5 h-3.5 absolute right-2.5 top-3.5 text-zinc-500 pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Budget Mode</label>
                <div className="relative">
                  <select
                    id="sel-setup-budget-mode"
                    value={budgetMode}
                    onChange={(e) => setBudgetMode(e.target.value as any)}
                    className={`w-full p-2.5 pr-8 text-xs rounded-xl border appearance-none focus:outline-none transition ${
                      isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                    }`}
                  >
                    <option value="Saver">Saver (50/20/30)</option>
                    <option value="Balanced">Balanced (50/30/20)</option>
                    <option value="Growth">Growth (40/20/40)</option>
                  </select>
                  <HelpCircle className="w-3.5 h-3.5 absolute right-2.5 top-3.5 text-zinc-500 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Fixed Expenses Section */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-bold text-zinc-400 uppercase block tracking-wider">Monthly Fixed Expenses</span>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="text-[8px] font-bold text-zinc-500 uppercase tracking-wider block mb-0.5">Rent</label>
                  <input
                    type="number"
                    id="inp-setup-rent"
                    value={rent}
                    onChange={(e) => setRent(Number(e.target.value))}
                    className={`w-full p-2 text-xs rounded-xl border focus:outline-none transition ${
                      isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-[8px] font-bold text-zinc-500 uppercase tracking-wider block mb-0.5">Bills</label>
                  <input
                    type="number"
                    id="inp-setup-bills"
                    value={bills}
                    onChange={(e) => setBills(Number(e.target.value))}
                    className={`w-full p-2 text-xs rounded-xl border focus:outline-none transition ${
                      isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-[8px] font-bold text-zinc-500 uppercase tracking-wider block mb-0.5">EMI</label>
                  <input
                    type="number"
                    id="inp-setup-emi"
                    value={emi}
                    onChange={(e) => setEmi(Number(e.target.value))}
                    className={`w-full p-2 text-xs rounded-xl border focus:outline-none transition ${
                      isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-[8px] font-bold text-zinc-500 uppercase tracking-wider block mb-0.5">Subs</label>
                  <input
                    type="number"
                    id="inp-setup-subs"
                    value={subscriptions}
                    onChange={(e) => setSubscriptions(Number(e.target.value))}
                    className={`w-full p-2 text-xs rounded-xl border focus:outline-none transition ${
                      isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                    }`}
                  />
                </div>
              </div>
            </div>

            <button
              id="btn-save-setup-profile"
              onClick={handleSaveConfig}
              className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 active:scale-95 ${
                isDark 
                  ? 'bg-white hover:bg-white/90 text-black shadow-[0_4px_12px_rgba(255,255,255,0.15)]' 
                  : 'bg-zinc-900 hover:bg-zinc-800 text-white shadow-[0_4px_12px_rgba(0,0,0,0.15)]'
              }`}
            >
              Save Setup Profile
            </button>
          </div>
        </div>
      )}

      {/* ADAPTIVE FORMULA INFO CARDS */}
      <div className={`p-5 rounded-[28px] border transition-all duration-300 ${
        isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-zinc-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)] text-zinc-900'
      }`}>
        <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block mb-2">
          Smart Budget Distribution ({budgetConfig.budgetMode} Mode)
        </span>
        <div className="text-xs space-y-2.5 pt-1.5">
          <div className="flex justify-between">
            <span className="text-zinc-500 font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              Needs ({allocations.needs * 100}%)
            </span>
            <span className="font-bold">₹{needsAllocation.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500 font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-400"></span>
              Wants ({allocations.wants * 100}%)
            </span>
            <span className="font-bold">₹{wantsAllocation.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between pb-3 border-b border-dashed border-zinc-800/10">
            <span className="text-zinc-500 font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              Savings / Invests ({allocations.savings * 100}%)
            </span>
            <span className="font-bold">₹{savingsAllocation.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between pt-2 font-bold text-xs uppercase tracking-wider text-zinc-400">
            <span>Total Fixed Commitments:</span>
            <span className={isDark ? 'text-white' : 'text-zinc-950'}>₹{fixedTotal.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </div>

      {/* MONTH-END FORECASTS & ADAPTIVE LEARNING */}
      <div className="grid grid-cols-2 gap-4">
        
        {/* Predictions Card */}
        <div className={`p-5 rounded-[28px] border flex flex-col justify-between transition-all duration-300 ${
          isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-zinc-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)] text-zinc-900'
        }`}>
          <div className="flex justify-between items-center text-zinc-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">Month End Forecast</span>
            <TrendingUp className="w-4 h-4 text-amber-400 animate-pulse" />
          </div>

          <div className="my-3.5">
            <h4 className="text-xl font-bold tracking-tight text-amber-500">
              ₹{monthEndPrediction.toLocaleString('en-IN')}
            </h4>
            <span className="text-[9px] text-zinc-400 mt-1 block leading-tight">
              Predicted spend speed based on {transactions.length} records.
            </span>
          </div>

          {monthEndPrediction > income ? (
            <span className="text-[9px] font-bold uppercase tracking-wider text-rose-500 leading-none">
              ⚠️ Warning: Deficit predicted
            </span>
          ) : (
            <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-500 leading-none">
              ✓ On track to save surplus
            </span>
          )}
        </div>

        {/* AI Learning Advisory Card */}
        <div className={`p-5 rounded-[28px] border flex flex-col justify-between transition-all duration-300 ${
          isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-zinc-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)] text-zinc-900'
        }`}>
          <div className="flex justify-between items-center text-zinc-400">
            <span className="text-[10px] uppercase font-bold tracking-wider">AI Coach Alert</span>
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          </div>

          <p className={`text-[10px] font-medium leading-relaxed my-3 ${isDark ? 'text-white/60' : 'text-zinc-600'}`}>
            "Your food spending is higher than planned. Next month, budget ₹10,000 for groceries and limit weekend dining to save ₹2,000."
          </p>

          <span className="text-[9px] font-bold text-purple-400 tracking-widest uppercase font-mono">
            Updated Monthly
          </span>
        </div>
      </div>

      {/* SAVINGS GOALS TRACKER */}
      <div className="space-y-3">
        <h3 className={`text-[10px] font-bold uppercase tracking-widest ${isDark ? 'text-white/40' : 'text-zinc-400'}`}>Saving Target Goals</h3>
        
        <div className="space-y-3.5">
          {savingGoals.map((g) => {
            const percentage = Math.round((g.savedAmount / g.targetAmount) * 100);
            return (
              <div
                key={g.id}
                className={`p-4 rounded-[24px] border space-y-3 transition-all duration-300 ${
                  isDark 
                    ? 'bg-white/5 border-white/10 text-white' 
                    : 'bg-white border-zinc-100 shadow-[0_4px_12px_rgba(0,0,0,0.01)] text-zinc-900'
                }`}
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: g.color }}></div>
                    <span className="font-bold text-xs">{g.name}</span>
                  </div>
                  <button
                    id={`btn-contribute-${g.id}`}
                    onClick={() => handleContribute(g.id)}
                    className={`py-1.5 px-3 rounded-full text-[9px] uppercase tracking-wider font-bold transition-all duration-300 ${
                      isDark 
                        ? 'bg-white text-black hover:bg-white/95' 
                        : 'bg-black text-white hover:bg-zinc-800'
                    }`}
                  >
                    Contribute
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-[10px] text-zinc-400 font-bold">
                    <span>₹{g.savedAmount.toLocaleString('en-IN')} / ₹{g.targetAmount.toLocaleString('en-IN')}</span>
                    <span>{percentage}%</span>
                  </div>
                  {/* Progress bar */}
                  <div className={`w-full h-2 rounded-full overflow-hidden relative ${isDark ? 'bg-white/5' : 'bg-zinc-100'}`}>
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${percentage}%`, backgroundColor: g.color }}
                    ></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* CONTRIBUTION MODAL OVERLAY */}
      {contribGoalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in-20 duration-300">
          <div className={`p-5 rounded-[28px] border max-w-xs w-full space-y-4 shadow-[0_20px_50px_rgba(0,0,0,0.3)] ${
            isDark ? 'bg-[#1c1c1e] border-white/10 text-white' : 'bg-white border-zinc-200 text-zinc-900'
          }`}>
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-zinc-400">Contribute to Savings</h4>
              <p className="text-[10px] text-zinc-500 mt-1">Increment your targeted goal funds.</p>
            </div>

            <input
              type="number"
              id="inp-contribution-amount"
              placeholder="Enter Amount (₹)"
              value={contribAmount}
              onChange={(e) => setContribAmount(e.target.value)}
              className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none transition ${
                isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
              }`}
            />

            <div className="flex gap-2.5 pt-1">
              <button
                id="btn-contribution-cancel"
                onClick={() => setContribGoalId(null)}
                className={`flex-1 py-2.5 text-xs font-bold rounded-xl border transition-all duration-300 uppercase tracking-wider text-[10px] ${
                  isDark ? 'border-white/10 hover:bg-white/5 text-white/60' : 'border-zinc-200 hover:bg-zinc-50 text-zinc-600'
                }`}
              >
                Cancel
              </button>
              <button
                id="btn-contribution-submit"
                onClick={handleSaveContribution}
                className={`flex-1 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 ${
                  isDark 
                    ? 'bg-white hover:bg-white/90 text-black' 
                    : 'bg-zinc-900 hover:bg-zinc-800 text-white'
                }`}
              >
                Deposit
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
