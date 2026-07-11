import React, { useState } from 'react';
import { Plus, Bell, Play, Pause, Trash2, Calendar, DollarSign, X } from 'lucide-react';
import { SubscriptionItem } from '../types';

interface SubscriptionSectionProps {
  subscriptions: SubscriptionItem[];
  onUpdateSubscriptions: (subs: SubscriptionItem[]) => void;
  isDark: boolean;
}

export const SubscriptionSection: React.FC<SubscriptionSectionProps> = ({
  subscriptions,
  onUpdateSubscriptions,
  isDark
}) => {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [cost, setCost] = useState('');
  const [category, setCategory] = useState('Bills');
  const [nextBillingDate, setNextBillingDate] = useState('');

  const totalCost = subscriptions
    .filter((s) => s.status === 'Active')
    .reduce((acc, curr) => acc + curr.cost, 0);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(cost);
    if (!name || isNaN(num) || num <= 0) return;

    const created: SubscriptionItem = {
      id: 'sub-' + Date.now(),
      name,
      cost: num,
      category,
      billingCycle: 'Monthly',
      nextBillingDate: nextBillingDate || new Date().toISOString().split('T')[0],
      status: 'Active'
    };

    onUpdateSubscriptions([...subscriptions, created]);
    setShowForm(false);
    setName('');
    setCost('');
  };

  const handleToggleStatus = (id: string) => {
    const updated = subscriptions.map((s) => {
      if (s.id === id) {
        return {
          ...s,
          status: (s.status === 'Active' ? 'Paused' : 'Active') as any
        };
      }
      return s;
    });
    onUpdateSubscriptions(updated);
  };

  const handleDelete = (id: string) => {
    const updated = subscriptions.filter((s) => s.id !== id);
    onUpdateSubscriptions(updated);
  };

  return (
    <div className="flex-1 flex flex-col items-stretch p-4 overflow-y-auto space-y-4">
      
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold font-sans tracking-tight">Subscriptions</h2>
          <p className={`text-[10px] uppercase font-bold tracking-widest ${isDark ? 'text-white/40' : 'text-zinc-500'}`}>
            Reoccurring Costs Tracker
          </p>
        </div>
        <button
          id="btn-add-subscription"
          onClick={() => setShowForm(!showForm)}
          className={`px-3.5 py-2.5 rounded-[16px] flex items-center gap-1 text-xs font-bold transition-all duration-300 active:scale-95 ${
            isDark 
              ? 'bg-white hover:bg-white/90 text-black shadow-[0_4px_12px_rgba(255,255,255,0.15)]' 
              : 'bg-zinc-900 hover:bg-zinc-800 text-white shadow-[0_4px_12px_rgba(0,0,0,0.15)]'
          }`}
        >
          <Plus className="w-4 h-4" />
          Add Sub
        </button>
      </div>

      {/* TOTAL COST SUMMARY CARD */}
      <div className={`p-5 rounded-[28px] border flex items-center justify-between transition-all duration-300 ${
        isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-zinc-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)] text-zinc-900'
      }`}>
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-xl">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block mb-0.5">Total Active Bill</span>
            <span className="text-xl font-bold font-sans">
              ₹{totalCost.toLocaleString('en-IN')}
              <span className="text-[10px] text-zinc-500 font-bold uppercase ml-1">/mo</span>
            </span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider block mb-1">Active Contracts</span>
          <span className="text-xs font-bold text-indigo-400">{subscriptions.filter(s => s.status === 'Active').length} Service(s)</span>
        </div>
      </div>

      {/* FORM INPUT DRAWER */}
      {showForm && (
        <form onSubmit={handleCreate} className={`p-5 rounded-[28px] border space-y-4 shadow-[0_12px_36px_rgba(0,0,0,0.15)] relative transition-all duration-300 ${
          isDark ? 'bg-[#1c1c1e] border-white/10' : 'bg-white border-zinc-200 text-zinc-900 shadow-[0_8px_30px_rgba(0,0,0,0.04)]'
        }`}>
          <div className="flex justify-between items-center pb-1">
            <span className="font-bold text-xs uppercase tracking-wider text-zinc-400">Track New Subscription</span>
            <button id="btn-close-sub-form" type="button" onClick={() => setShowForm(false)} className="text-zinc-400 hover:text-zinc-600">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Service Name</label>
              <input
                type="text"
                id="inp-sub-name"
                placeholder="Netflix, Gym"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none transition ${
                  isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                }`}
              />
            </div>
            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Monthly Cost (₹)</label>
              <input
                type="number"
                id="inp-sub-cost"
                placeholder="199"
                required
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none transition ${
                  isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                }`}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Category</label>
              <div className="relative">
                <select
                  id="sel-sub-cat"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={`w-full p-2.5 text-xs rounded-xl border appearance-none focus:outline-none transition ${
                    isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                  }`}
                >
                  <option value="Entertainment">Entertainment</option>
                  <option value="Bills">Bills</option>
                  <option value="Health">Health</option>
                  <option value="Education">Education</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 block mb-1">Next Billing Date</label>
              <input
                type="date"
                id="inp-sub-date"
                value={nextBillingDate}
                onChange={(e) => setNextBillingDate(e.target.value)}
                className={`w-full p-2.5 text-xs rounded-xl border focus:outline-none transition ${
                  isDark ? 'bg-black/40 border-white/10 text-white focus:border-white/20' : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
                }`}
              />
            </div>
          </div>

          <button
            id="btn-sub-submit"
            type="submit"
            className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all duration-300 active:scale-95 ${
              isDark 
                ? 'bg-white hover:bg-white/90 text-black shadow-[0_4px_12px_rgba(255,255,255,0.15)]' 
                : 'bg-zinc-900 hover:bg-zinc-800 text-white shadow-[0_4px_12px_rgba(0,0,0,0.15)]'
            }`}
          >
            Save Subscription
          </button>
        </form>
      )}

      {/* SUBSCRIPTIONS LIST */}
      <div className="space-y-3.5">
        {subscriptions.map((s) => (
          <div
            key={s.id}
            className={`p-4 rounded-[24px] border flex items-center justify-between transition-all duration-300 ${
              s.status === 'Paused' ? 'opacity-40' : ''
            } ${
              isDark 
                ? 'bg-white/5 border-white/10 text-white' 
                : 'bg-white border-zinc-100 shadow-[0_4px_12px_rgba(0,0,0,0.01)] text-zinc-900'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${isDark ? 'bg-white/5' : 'bg-zinc-100'}`}>
                <Calendar className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h4 className="font-bold text-xs">{s.name}</h4>
                <p className="text-[9px] text-zinc-400 mt-0.5 font-bold uppercase tracking-wider">
                  Renews: {s.nextBillingDate} • {s.category}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <span className="font-bold text-xs block">₹{s.cost}/mo</span>
                <span className={`text-[8px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full mt-1 inline-block ${
                  s.status === 'Active' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-zinc-500/15 text-zinc-400'
                }`}>
                  {s.status}
                </span>
              </div>

              <div className="flex flex-col gap-1 shrink-0">
                <button
                  id={`btn-toggle-sub-${s.id}`}
                  onClick={() => handleToggleStatus(s.id)}
                  title={s.status === 'Active' ? 'Pause subscription' : 'Activate subscription'}
                  className={`p-1.5 rounded-lg hover:bg-white/5 transition-all duration-300 ${isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-600 hover:bg-zinc-100'}`}
                >
                  {s.status === 'Active' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  id={`btn-delete-sub-${s.id}`}
                  onClick={() => handleDelete(s.id)}
                  className="p-1.5 rounded-lg hover:bg-rose-500/15 text-rose-400 transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {subscriptions.length === 0 && (
          <p className="text-xs text-center text-zinc-500 py-10">No reoccurring subscriptions configured yet.</p>
        )}
      </div>

    </div>
  );
};
