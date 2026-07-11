import React, { useState } from 'react';
import { Plus, UserPlus, Users, MessageSquare, Check, X, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { BorrowLendItem } from '../types';

interface BorrowLendSectionProps {
  borrowLendItems: BorrowLendItem[];
  onUpdateBorrowLend: (items: BorrowLendItem[]) => void;
  isDark: boolean;
}

export const BorrowLendSection: React.FC<BorrowLendSectionProps> = ({
  borrowLendItems,
  onUpdateBorrowLend,
  isDark
}) => {
  const [showForm, setShowForm] = useState(false);
  const [personName, setPersonName] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<'Borrowed' | 'Lent'>('Borrowed');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');

  const [reminderMessage, setReminderMessage] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(amount);
    if (!personName || isNaN(num) || num <= 0) return;

    const created: BorrowLendItem = {
      id: 'bl-' + Date.now(),
      personName,
      amount: num,
      type,
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      status: 'Pending',
      notes,
      payments: []
    };

    onUpdateBorrowLend([created, ...borrowLendItems]);
    setShowForm(false);
    setPersonName('');
    setAmount('');
    setNotes('');
  };

  const handleSettle = (id: string) => {
    const updated = borrowLendItems.map((item) => {
      if (item.id === id) {
        return { ...item, status: 'Settled' as const };
      }
      return item;
    });
    onUpdateBorrowLend(updated);
  };

  const handleDelete = (id: string) => {
    const updated = borrowLendItems.filter((item) => item.id !== id);
    onUpdateBorrowLend(updated);
  };

  const triggerReminder = (item: BorrowLendItem) => {
    const text = `Hi ${item.personName}, this is a gentle reminder regarding the ₹${item.amount} ${
      item.type === 'Lent' ? 'lent to you' : 'I borrowed from you'
    }, due on ${item.dueDate}. Thanks!`;
    setReminderMessage(text);
    setTimeout(() => {
      setReminderMessage('');
    }, 4000);
  };

  return (
    <div className="flex-1 flex flex-col items-stretch p-4 overflow-y-auto space-y-4">
      
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold font-sans tracking-tight">Debts & Loans</h2>
          <p className={`text-[10px] uppercase font-bold tracking-widest ${isDark ? 'text-white/40' : 'text-zinc-500'}`}>
            Borrow & Lending Tracker
          </p>
        </div>
        <button
          id="btn-add-borrow-lend"
          onClick={() => setShowForm(!showForm)}
          className={`px-3.5 py-2.5 rounded-[16px] flex items-center gap-1 text-xs font-bold transition-all duration-300 active:scale-95 ${
            isDark 
              ? 'bg-white hover:bg-white/90 text-black shadow-[0_4px_12px_rgba(255,255,255,0.15)]' 
              : 'bg-zinc-900 hover:bg-zinc-800 text-white shadow-[0_4px_12px_rgba(0,0,0,0.15)]'
          }`}
        >
          <UserPlus className="w-4 h-4" />
          Add Record
        </button>
      </div>

      {/* REMINDER ALERTS BANNER */}
      {reminderMessage && (
        <div className={`p-4 border rounded-[20px] animate-in slide-in-from-top-4 duration-300 ${
          isDark ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-emerald-50 border-emerald-100 text-emerald-800'
        }`}>
          <h4 className="text-xs font-bold flex items-center gap-1.5 uppercase tracking-wider">
            <MessageSquare className="w-4 h-4" />
            SMS Reminder Generated
          </h4>
          <p className="text-[10px] mt-1.5 leading-relaxed font-mono font-medium">
            "{reminderMessage}"
          </p>
        </div>
      )}

      {/* FORM INPUT DRAWER */}
      {showForm && (
        <form onSubmit={handleCreate} className={`p-5 rounded-[28px] border space-y-4 shadow-[0_12px_36px_rgba(0,0,0,0.15)] relative transition-all duration-300 ${
          isDark ? 'bg-[#1c1c1e] border-white/10' : 'bg-white border-zinc-200 text-zinc-900 shadow-[0_8px_30px_rgba(0,0,0,0.04)]'
        }`}>
          <div className="flex justify-between items-center pb-1">
            <span className="font-bold text-xs uppercase tracking-wider text-zinc-400">Log Borrow/Lent Money</span>
            <button id="btn-close-bl-form" type="button" onClick={() => setShowForm(false)} className="text-zinc-400 hover:text-zinc-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Contact / Person</label>
              <input
                type="text"
                id="inp-bl-person"
                placeholder="Rahul"
                required
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none transition ${
                  isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                }`}
              />
            </div>
            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Amount (₹)</label>
              <input
                type="number"
                id="inp-bl-amount"
                placeholder="5000"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none transition ${
                  isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                }`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Record Type</label>
              <div className="relative">
                <select
                  id="sel-bl-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className={`w-full p-2.5 text-xs rounded-xl border appearance-none focus:outline-none transition ${
                    isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                  }`}
                >
                  <option value="Borrowed">Borrowed (I owe them)</option>
                  <option value="Lent">Lent (They owe me)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Due Date</label>
              <input
                type="date"
                id="inp-bl-date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none transition ${
                  isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                }`}
              />
            </div>
          </div>

          <div>
            <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Notes / Details</label>
            <input
              type="text"
              id="inp-bl-notes"
              placeholder="e.g. Borrowed for trip tickets"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none transition ${
                isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
              }`}
            />
          </div>

          <button
            id="btn-bl-submit"
            type="submit"
            className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 active:scale-95 ${
              isDark 
                ? 'bg-white hover:bg-white/90 text-black shadow-[0_4px_12px_rgba(255,255,255,0.15)]' 
                : 'bg-zinc-900 hover:bg-zinc-800 text-white shadow-[0_4px_12px_rgba(0,0,0,0.15)]'
            }`}
          >
            Save Record
          </button>
        </form>
      )}

      {/* ACTIVE ITEMS LIST */}
      <div className="space-y-3.5">
        {borrowLendItems.map((item) => (
          <div
            key={item.id}
            className={`p-4 rounded-[24px] border space-y-3.5 transition-all duration-300 ${
              item.status === 'Settled'
                ? 'opacity-40'
                : ''
            } ${
              isDark 
                ? 'bg-white/5 border-white/10 text-white' 
                : 'bg-white border-zinc-100 shadow-[0_4px_12px_rgba(0,0,0,0.01)] text-zinc-900'
            }`}
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl transition ${
                  item.type === 'Lent' 
                    ? (isDark ? 'bg-emerald-500/10 text-emerald-400' : 'bg-emerald-50 text-emerald-600') 
                    : (isDark ? 'bg-amber-500/10 text-amber-400' : 'bg-amber-50 text-amber-600')
                }`}>
                  {item.type === 'Lent' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                </div>
                <div>
                  <h4 className="font-bold text-xs">{item.personName}</h4>
                  <span className="text-[9px] text-zinc-400 block mt-0.5 font-bold uppercase tracking-wider">
                    {item.type} • Due on {item.dueDate}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className="font-bold text-xs block">
                  ₹{item.amount.toLocaleString('en-IN')}
                </span>
                <span className={`text-[8px] uppercase tracking-wider font-bold px-2 py-1 rounded-full mt-1 inline-block ${
                  item.status === 'Settled' 
                    ? (isDark ? 'bg-white/5 text-zinc-400' : 'bg-zinc-100 text-zinc-500') 
                    : 'bg-indigo-500/10 text-indigo-400'
                }`}>
                  {item.status}
                </span>
              </div>
            </div>

            {item.notes && (
              <p className={`text-[10px] italic leading-relaxed px-1 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                "{item.notes}"
              </p>
            )}

            {/* Actions for Pending Loans */}
            {item.status === 'Pending' && (
              <div className="flex gap-2 pt-2 border-t border-dashed border-zinc-800/10">
                <button
                  id={`btn-remind-${item.id}`}
                  onClick={() => triggerReminder(item)}
                  className={`flex-1 py-2 text-[9px] uppercase tracking-wider font-bold rounded-xl transition-all duration-300 ${
                    isDark 
                      ? 'bg-white/5 hover:bg-white/10 text-white' 
                      : 'bg-zinc-100 hover:bg-zinc-200 text-zinc-700'
                  }`}
                >
                  Remind SMS
                </button>
                <button
                  id={`btn-settle-${item.id}`}
                  onClick={() => handleSettle(item.id)}
                  className={`flex-1 py-2 text-[9px] uppercase tracking-wider font-bold rounded-xl transition-all duration-300 ${
                    isDark 
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-black' 
                      : 'bg-black hover:bg-zinc-800 text-white'
                  }`}
                >
                  Settle Debt
                </button>
                <button
                  id={`btn-del-bl-${item.id}`}
                  onClick={() => handleDelete(item.id)}
                  className="py-2 px-3 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-[9px] font-bold uppercase tracking-wider rounded-xl transition"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        ))}

        {borrowLendItems.length === 0 && (
          <p className="text-xs text-center text-zinc-500 py-10">No debts or loans tracked yet.</p>
        )}
      </div>

    </div>
  );
};
