import React, { useState } from 'react';
import { Search, Plus, Filter, Calendar, X, Edit2, Trash2, CheckCircle2, ChevronDown } from 'lucide-react';
import { Transaction } from '../types';

interface ExpenseTrackerProps {
  transactions: Transaction[];
  onAddTransaction: (tx: Transaction) => void;
  onEditTransaction: (tx: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
  isDark: boolean;
}

export const ExpenseTracker: React.FC<ExpenseTrackerProps> = ({
  transactions,
  onAddTransaction,
  onEditTransaction,
  onDeleteTransaction,
  isDark
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'All' | 'Today' | 'Week' | 'Month' | 'Custom'>('All');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  
  // Create / Edit inline state
  const [showForm, setShowForm] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  // Form Fields
  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState('Food & Drinks');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Cash' | 'Credit Card' | 'Debit Card'>('UPI');
  const [paymentApp, setPaymentApp] = useState<'Google Pay' | 'PhonePe' | 'Paytm' | 'BHIM' | 'Amazon Pay' | 'Other'>('Google Pay');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');

  const categories = [
    'Food & Drinks', 'Shopping', 'Travel', 'Bills', 'Rent', 'Health',
    'Entertainment', 'Education', 'Subscription', 'Investment', 'Business', 'Other'
  ];

  // Open Form for Adding
  const handleOpenAdd = () => {
    setEditingTx(null);
    setAmount('');
    setMerchant('');
    setCategory('Food & Drinks');
    setPaymentMethod('UPI');
    setPaymentApp('Google Pay');
    setDate(new Date().toISOString().split('T')[0]);
    setDescription('');
    setShowForm(true);
  };

  // Open Form for Editing
  const handleOpenEdit = (tx: Transaction) => {
    setEditingTx(tx);
    setAmount(tx.amount.toString());
    setMerchant(tx.merchant);
    setCategory(tx.category);
    setPaymentMethod(tx.paymentMethod);
    if (tx.paymentApp) setPaymentApp(tx.paymentApp);
    setDate(tx.date);
    setDescription(tx.description);
    setShowForm(true);
  };

  // Save / Update Form Submit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (isNaN(num) || num <= 0 || !merchant) return;

    if (editingTx) {
      // Editing
      const updated: Transaction = {
        ...editingTx,
        amount: num,
        merchant,
        category,
        paymentMethod,
        paymentApp: paymentMethod === 'UPI' ? paymentApp : undefined,
        date,
        description
      };
      onEditTransaction(updated);
    } else {
      // Creating
      const created: Transaction = {
        id: 'tx-' + Date.now(),
        amount: num,
        merchant,
        category,
        paymentMethod,
        paymentApp: paymentMethod === 'UPI' ? paymentApp : undefined,
        date,
        time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        description,
        status: 'Success'
      };
      onAddTransaction(created);
    }
    setShowForm(false);
  };

  // Filtering Logic
  const getFilteredTransactions = () => {
    let result = [...transactions];

    // Search query check
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (t) =>
          t.merchant.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          (t.description && t.description.toLowerCase().includes(q))
      );
    }

    // Date range filter
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    result = result.filter((t) => {
      const txDateStr = t.date; // YYYY-MM-DD
      const txTime = new Date(txDateStr).getTime();

      if (activeFilter === 'Today') {
        return txDateStr === now.toISOString().split('T')[0];
      }
      if (activeFilter === 'Week') {
        const oneWeekAgo = now.getTime() - 7 * 24 * 60 * 60 * 1000;
        return txTime >= oneWeekAgo;
      }
      if (activeFilter === 'Month') {
        const firstDayOfMonthStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
        return txDateStr >= firstDayOfMonthStr;
      }
      if (activeFilter === 'Custom') {
        if (customStart && customEnd) {
          return txDateStr >= customStart && txDateStr <= customEnd;
        }
      }
      return true; // All
    });

    // Sort descending by date & time
    return result.sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));
  };

  const filtered = getFilteredTransactions();

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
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
    <div className="flex-1 flex flex-col items-stretch p-4 overflow-y-auto space-y-4">
      
      {/* HEADER SECTION */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold font-sans tracking-tight">Ledger Book</h2>
          <p className={`text-[10px] uppercase font-bold tracking-widest ${isDark ? 'text-white/40' : 'text-zinc-500'}`}>
            {transactions.length} Total Expenses Logged
          </p>
        </div>
        <button
          id="btn-add-expense-manual"
          onClick={handleOpenAdd}
          className={`px-4 py-2.5 rounded-[16px] flex items-center gap-1.5 text-xs font-bold transition-all duration-300 active:scale-95 ${
            isDark 
              ? 'bg-white hover:bg-white/90 text-black shadow-[0_4px_12px_rgba(255,255,255,0.15)]' 
              : 'bg-zinc-900 hover:bg-zinc-800 text-white shadow-[0_4px_12px_rgba(0,0,0,0.15)]'
          }`}
        >
          <Plus className="w-4 h-4 stroke-[2.5px]" />
          Add Expense
        </button>
      </div>

      {/* SEARCH AND FILTER SHEET */}
      <div className="space-y-3">
        {/* Search */}
        <div className={`relative flex items-center rounded-2xl border transition-all duration-300 ${
          isDark 
            ? 'bg-[#1c1c1e] border-white/10 text-white focus-within:border-white/20' 
            : 'bg-white border-zinc-200/80 text-zinc-900 shadow-[0_4px_12px_rgba(0,0,0,0.01)] focus-within:border-zinc-300'
        }`}>
          <Search className="w-4 h-4 absolute left-3.5 text-zinc-500" />
          <input
            type="text"
            id="inp-search-ledger"
            placeholder="Search merchant, category, bills..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 text-xs bg-transparent focus:outline-none placeholder-zinc-500 font-medium"
          />
          {searchQuery && (
            <button id="btn-clear-search" onClick={() => setSearchQuery('')} className="absolute right-3.5 text-zinc-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Date Filter Chips */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 select-none scrollbar-none">
          {(['All', 'Today', 'Week', 'Month', 'Custom'] as const).map((mode) => (
            <button
              key={mode}
              id={`btn-filter-${mode.toLowerCase()}`}
              onClick={() => setActiveFilter(mode)}
              className={`py-1.5 px-4 text-[10px] font-bold tracking-wider uppercase rounded-full transition-all duration-300 whitespace-nowrap ${
                activeFilter === mode
                  ? (isDark ? 'bg-white text-black' : 'bg-black text-white')
                  : (isDark ? 'bg-white/5 text-white/60 hover:bg-white/10' : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200')
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Custom Date Range Panel */}
        {activeFilter === 'Custom' && (
          <div className={`p-4 rounded-[24px] border grid grid-cols-2 gap-3 transition-all duration-300 ${
            isDark ? 'bg-white/5 border-white/10' : 'bg-white border-zinc-200/80 shadow-[0_4px_12px_rgba(0,0,0,0.01)]'
          }`}>
            <div>
              <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block">Start Date</label>
              <input
                type="date"
                id="inp-filter-start"
                value={customStart}
                onChange={(e) => setCustomStart(e.target.value)}
                className={`w-full p-2 text-xs rounded-xl border mt-1 focus:outline-none transition ${
                  isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                }`}
              />
            </div>
            <div>
              <label className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider block">End Date</label>
              <input
                type="date"
                id="inp-filter-end"
                value={customEnd}
                onChange={(e) => setCustomEnd(e.target.value)}
                className={`w-full p-2 text-xs rounded-xl border mt-1 focus:outline-none transition ${
                  isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                }`}
              />
            </div>
          </div>
        )}
      </div>

      {/* MAIN CRUD MODAL / SHEET INLINE DRAWER */}
      {showForm && (
        <div className={`p-5 rounded-[28px] border space-y-4 shadow-[0_12px_36px_rgba(0,0,0,0.15)] relative animate-in fade-in-50 duration-200 transition-all ${
          isDark 
            ? 'bg-[#1c1c1e] border-white/10 text-white' 
            : 'bg-white border-zinc-200 text-zinc-900 shadow-[0_8px_30px_rgba(0,0,0,0.04)]'
        }`}>
          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <h3 className="font-bold text-xs uppercase tracking-wider text-zinc-400">{editingTx ? 'Edit Transaction' : 'Log New Expense'}</h3>
            <button id="btn-close-ledger-form" onClick={() => setShowForm(false)} className={`p-1.5 rounded-full transition-colors ${
              isDark ? 'hover:bg-white/10 text-zinc-400 hover:text-white' : 'hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900'
            }`}>
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 block mb-1">Amount (₹)</label>
                <input
                  type="number"
                  id="inp-form-amount"
                  placeholder="e.g. 500"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none transition ${
                    isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                  }`}
                />
              </div>
              <div>
                <label className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 block mb-1">Merchant / Payee</label>
                <input
                  type="text"
                  id="inp-form-merchant"
                  placeholder="e.g. Starbucks, Rent"
                  required
                  value={merchant}
                  onChange={(e) => setMerchant(e.target.value)}
                  className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none transition ${
                    isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 block mb-1">Category</label>
                <div className="relative">
                  <select
                    id="sel-form-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={`w-full p-2.5 pr-8 text-xs rounded-xl border appearance-none focus:outline-none transition ${
                      isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                    }`}
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-3.5 text-zinc-500 pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 block mb-1">Method</label>
                <div className="relative">
                  <select
                    id="sel-form-method"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className={`w-full p-2.5 pr-8 text-xs rounded-xl border appearance-none focus:outline-none transition ${
                      isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                    }`}
                  >
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Credit Card">Credit Card</option>
                    <option value="Debit Card">Debit Card</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-3.5 text-zinc-500 pointer-events-none" />
                </div>
              </div>
            </div>

            {paymentMethod === 'UPI' && (
              <div>
                <label className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 block mb-1">UPI Pay App</label>
                <div className="relative">
                  <select
                    id="sel-form-pay-app"
                    value={paymentApp}
                    onChange={(e) => setPaymentApp(e.target.value as any)}
                    className={`w-full p-2.5 pr-8 text-xs rounded-xl border appearance-none focus:outline-none transition ${
                      isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                    }`}
                  >
                    <option value="Google Pay">Google Pay</option>
                    <option value="PhonePe">PhonePe</option>
                    <option value="Paytm">Paytm</option>
                    <option value="BHIM">BHIM</option>
                    <option value="Amazon Pay">Amazon Pay</option>
                    <option value="Other">Other</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-3.5 text-zinc-500 pointer-events-none" />
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 block mb-1">Date</label>
                <input
                  type="date"
                  id="inp-form-date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none transition ${
                    isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                  }`}
                />
              </div>
              <div>
                <label className="text-[9px] font-bold uppercase tracking-widest text-zinc-400 block mb-1">Notes</label>
                <input
                  type="text"
                  id="inp-form-notes"
                  placeholder="e.g. Lunch with friends"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none transition ${
                    isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                  }`}
                />
              </div>
            </div>

            <button
              id="btn-form-submit"
              type="submit"
              className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 active:scale-95 ${
                isDark 
                  ? 'bg-white hover:bg-white/90 text-black shadow-[0_4px_12px_rgba(255,255,255,0.15)]' 
                  : 'bg-zinc-900 hover:bg-zinc-800 text-white shadow-[0_4px_12px_rgba(0,0,0,0.15)]'
              }`}
            >
              {editingTx ? 'Save Updates' : 'Track Expense'}
            </button>
          </form>
        </div>
      )}

      {/* TRANSACTION LIST CARD BODY */}
      <div className="space-y-3 flex-1 pb-4">
        {filtered.map((tx) => (
          <div
            key={tx.id}
            className={`p-4 rounded-[24px] border flex items-center justify-between group transition-all duration-200 ${
              isDark 
                ? 'bg-white/5 border-white/10 text-white' 
                : 'bg-white border-zinc-100 shadow-[0_4px_12px_rgba(0,0,0,0.01)] text-zinc-900'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-lg shrink-0 ${
                isDark ? 'bg-white/10' : 'bg-zinc-100'
              }`}>
                {getCategoryIcon(tx.category)}
              </div>
              <div className="min-w-0">
                <h4 className="font-bold text-xs truncate leading-snug">{tx.merchant}</h4>
                <p className={`text-[10px] mt-0.5 truncate leading-none ${isDark ? 'text-white/40' : 'text-zinc-400'}`}>
                  {tx.date} • {tx.time}
                </p>
                {tx.description && (
                  <p className="text-[10px] text-zinc-500 italic mt-1.5 truncate max-w-[150px] leading-none">
                    "{tx.description}"
                  </p>
                )}
              </div>
            </div>

            {/* Action buttons visible on hover/focus & standard display */}
            <div className="flex items-center gap-4">
              <div className="text-right shrink-0">
                <span className="font-bold text-xs block text-rose-500">
                  - ₹{tx.amount.toLocaleString('en-IN')}
                </span>
                <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full mt-1.5 inline-block ${
                  isDark 
                    ? 'bg-white/10 text-white/80 border border-white/10' 
                    : 'bg-zinc-100 text-zinc-600 border border-zinc-200/50'
                }`}>
                  {tx.paymentMethod}
                </span>
              </div>

              {/* CRUD Controls */}
              <div className="flex flex-col gap-1.5 shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
                <button
                  id={`btn-edit-${tx.id}`}
                  onClick={() => handleOpenEdit(tx)}
                  className={`p-1.5 rounded-xl transition ${
                    isDark 
                      ? 'hover:bg-white/10 text-white/60 hover:text-white' 
                      : 'hover:bg-zinc-100 text-zinc-400 hover:text-zinc-950'
                  }`}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  id={`btn-del-${tx.id}`}
                  onClick={() => onDeleteTransaction(tx.id)}
                  className="p-1.5 rounded-xl hover:bg-rose-500/10 text-rose-400 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className={`text-center py-12 rounded-[28px] border border-dashed ${
            isDark ? 'border-white/10 text-white/40' : 'border-zinc-200 text-zinc-400'
          }`}>
            <p className="text-xs font-medium">No transactions match your filters.</p>
          </div>
        )}
      </div>

    </div>
  );
};
