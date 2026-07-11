import React, { useState } from 'react';
import { PieChart, TrendingUp, Calendar, CreditCard, BarChart2, Info } from 'lucide-react';
import { Transaction } from '../types';

interface AnalyticsSectionProps {
  transactions: Transaction[];
  isDark: boolean;
}

export const AnalyticsSection: React.FC<AnalyticsSectionProps> = ({
  transactions,
  isDark
}) => {
  const [activeChartTab, setActiveChartTab] = useState<'Category' | 'Daily' | 'Monthly' | 'Heatmap' | 'Payment'>('Category');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // 1. Category Spending Calculations
  const categoryTotals: { [key: string]: number } = {};
  transactions.forEach((tx) => {
    categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
  });

  const totalSpent = Object.values(categoryTotals).reduce((a, b) => a + b, 0) || 1;
  const categoryChartData = Object.keys(categoryTotals).map((cat) => ({
    name: cat,
    value: categoryTotals[cat],
    percentage: Math.round((categoryTotals[cat] / totalSpent) * 100)
  })).sort((a, b) => b.value - a.value);

  // 2. Daily Spending Calculations (Line Chart)
  // Get last 7 days of dates
  const dailySpendData = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - idx);
    const dateStr = d.toISOString().split('T')[0];
    const dayLabel = d.toLocaleDateString('en-US', { weekday: 'short' });
    const amount = transactions
      .filter((tx) => tx.date === dateStr)
      .reduce((acc, curr) => acc + curr.amount, 0);
    return { date: dateStr, label: dayLabel, amount };
  }).reverse();

  // 3. Monthly Spending Comparison (Bar Chart)
  const monthlyData = [
    { name: 'May', amount: 28000 },
    { name: 'Jun', amount: 34000 },
    { name: 'Jul', amount: transactions.reduce((acc, curr) => acc + curr.amount, 0) } // Dynamic current month
  ];

  // 4. Calendar Heatmap
  // Generate 21 blocks (3 weeks) leading up to today
  const heatmapData = Array.from({ length: 21 }).map((_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (20 - idx));
    const dateStr = d.toISOString().split('T')[0];
    const amount = transactions
      .filter((tx) => tx.date === dateStr)
      .reduce((acc, curr) => acc + curr.amount, 0);
    return { date: dateStr, amount };
  });

  // 5. Payment Method Calculations (Bar/Pie split)
  const paymentTotals: { [key: string]: number } = { UPI: 0, Cash: 0, 'Credit Card': 0, 'Debit Card': 0 };
  transactions.forEach((tx) => {
    paymentTotals[tx.paymentMethod] = (paymentTotals[tx.paymentMethod] || 0) + tx.amount;
  });

  const paymentData = Object.keys(paymentTotals).map((m) => ({
    name: m,
    value: paymentTotals[m],
    percentage: Math.round((paymentTotals[m] / totalSpent) * 100)
  }));

  const categoryColors: { [key: string]: string } = {
    'Food & Drinks': '#6366f1', // Indigo
    'Shopping': '#ec4899', // Pink
    'Travel': '#3b82f6', // Blue
    'Bills': '#f59e0b', // Amber
    'Rent': '#10b981', // Emerald
    'Health': '#ef4444', // Red
    'Entertainment': '#a855f7', // Purple
    'Education': '#14b8a6', // Teal
    'Subscription': '#06b6d4', // Cyan
    'Investment': '#84cc16', // Lime
    'Business': '#64748b', // Slate
    'Other': '#d946ef' // Fuchsia
  };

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
    <div className="flex-1 flex flex-col items-stretch p-4 overflow-y-auto space-y-5">
      
      {/* HEADER */}
      <div>
        <h2 className="text-xl font-bold font-sans tracking-tight">Visual Analytics</h2>
        <p className={`text-[10px] uppercase font-bold tracking-widest ${isDark ? 'text-white/40' : 'text-zinc-500'}`}>
          Trackify Interactive Charts Engine
        </p>
      </div>

      {/* HORIZONTAL MINI TAB CHIPS FOR CHART SELECTOR */}
      <div className={`flex gap-1 overflow-x-auto pb-1 select-none scrollbar-none border-b ${
        isDark ? 'border-white/5' : 'border-zinc-100'
      }`}>
        {[
          { key: 'Category', label: 'Categories', icon: PieChart },
          { key: 'Daily', label: 'Daily Trend', icon: TrendingUp },
          { key: 'Monthly', label: 'Monthly Compare', icon: BarChart2 },
          { key: 'Heatmap', label: 'High Spend Days', icon: Calendar },
          { key: 'Payment', label: 'Payment Splits', icon: CreditCard }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              id={`btn-chart-tab-${tab.key.toLowerCase()}`}
              onClick={() => {
                setActiveChartTab(tab.key as any);
                setHoveredIndex(null);
              }}
              className={`py-2 px-3.5 rounded-[14px] flex items-center gap-1.5 text-[10px] uppercase tracking-wider font-bold transition-all duration-300 whitespace-nowrap ${
                activeChartTab === tab.key
                  ? (isDark ? 'bg-white text-black' : 'bg-black text-white')
                  : (isDark ? 'bg-white/5 text-white/50 hover:bg-white/10' : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200')
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* CHART DISPATCHER VIEW */}
      <div className={`p-5 rounded-[28px] border min-h-[250px] flex flex-col justify-between transition-all duration-300 ${
        isDark 
          ? 'bg-white/5 border-white/10 text-white' 
          : 'bg-white border-zinc-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)] text-zinc-900'
      }`}>
        
        {/* CHART 1: CATEGORY SPENDING (Donut / Segmented bar representation) */}
        {activeChartTab === 'Category' && (
          <div className="space-y-4 flex-1 flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-white/40' : 'text-zinc-400'}`}>Category Share</span>
              <span className={`text-xs font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>Total: ₹{totalSpent.toLocaleString('en-IN')}</span>
            </div>

            {/* Custom SVG Donut / Rounded Bar Visual */}
            <div className="relative flex items-center justify-center py-2">
              {/* Stacked Row Segment Bar */}
              <div className={`w-full h-4 rounded-full flex overflow-hidden ${isDark ? 'bg-white/5' : 'bg-zinc-100'}`}>
                {categoryChartData.map((data, idx) => (
                  <div
                    key={data.name}
                    id={`bar-segment-${idx}`}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    className="h-full cursor-pointer transition-all duration-300 hover:opacity-80"
                    style={{
                      width: `${data.percentage}%`,
                      backgroundColor: categoryColors[data.name] || '#6366f1'
                    }}
                  ></div>
                ))}
              </div>
            </div>

            {/* Grid of details */}
            <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
              {categoryChartData.map((data, idx) => (
                <div
                  key={data.name}
                  className={`flex items-center justify-between p-2.5 rounded-xl border transition-all duration-300 ${
                    hoveredIndex === idx
                      ? (isDark ? 'bg-white/10 border-white/10' : 'bg-zinc-100 border-zinc-200')
                      : 'bg-transparent border-transparent'
                  }`}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-xs">{getCategoryIcon(data.name)}</span>
                    <span className="text-xs font-bold">{data.name}</span>
                    <span className="text-[10px] text-zinc-400 font-mono">({data.percentage}%)</span>
                  </div>
                  <span className="text-xs font-bold font-sans">
                    ₹{data.value.toLocaleString('en-IN')}
                  </span>
                </div>
              ))}

              {categoryChartData.length === 0 && (
                <p className="text-xs text-center text-zinc-500 py-6">No spending categories yet.</p>
              )}
            </div>
          </div>
        )}

        {/* CHART 2: DAILY SPENDING TREND (Line Chart) */}
        {activeChartTab === 'Daily' && (
          <div className="space-y-4 flex-1 flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-white/40' : 'text-zinc-400'}`}>7-Day Spending Speed</span>
              <TrendingUp className="w-4 h-4 text-emerald-400" />
            </div>

            {/* Premium custom line chart in SVG */}
            <div className="w-full h-32 relative pt-4">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="chart-glow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.3"/>
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0"/>
                  </linearGradient>
                </defs>

                {/* Draw mathematically precise curves */}
                {(() => {
                  const maxAmount = Math.max(...dailySpendData.map((d) => d.amount), 1000);
                  const points = dailySpendData.map((d, index) => {
                    const x = (index / (dailySpendData.length - 1)) * 100;
                    const y = 100 - (d.amount / maxAmount) * 80 - 10; // offset so it doesn't touch edges
                    return `${x},${y}`;
                  });

                  const pathStr = `M ${points.join(' L ')}`;
                  const fillStr = `${pathStr} L 100,100 L 0,100 Z`;

                  return (
                    <>
                      {/* Grid line guidelines */}
                      <line x1="0" y1="10" x2="100" y2="10" stroke={isDark ? 'rgba(255,255,255,0.05)' : '#f4f4f5'} strokeWidth="0.5" strokeDasharray="2" />
                      <line x1="0" y1="50" x2="100" y2="50" stroke={isDark ? 'rgba(255,255,255,0.05)' : '#f4f4f5'} strokeWidth="0.5" strokeDasharray="2" />
                      <line x1="0" y1="90" x2="100" y2="90" stroke={isDark ? 'rgba(255,255,255,0.05)' : '#f4f4f5'} strokeWidth="0.5" strokeDasharray="2" />

                      {/* Area Fill */}
                      <path d={fillStr} fill="url(#chart-glow)" />

                      {/* Line */}
                      <path d={pathStr} fill="none" stroke="#6366f1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

                      {/* Custom point circles */}
                      {dailySpendData.map((d, idx) => {
                        const x = (idx / (dailySpendData.length - 1)) * 100;
                        const y = 100 - (d.amount / maxAmount) * 80 - 10;
                        return (
                          <g key={idx} className="cursor-pointer">
                            <circle
                              cx={x}
                              cy={y}
                              r="3.5"
                              fill="#6366f1"
                              stroke={isDark ? '#1c1c1e' : '#ffffff'}
                              strokeWidth="1.5"
                            />
                            {/* Interactive value label */}
                            <text
                              x={x}
                              y={y - 8}
                              textAnchor="middle"
                              fill={isDark ? 'rgba(255,255,255,0.4)' : '#52525b'}
                              fontSize="6.5"
                              fontWeight="bold"
                              fontFamily="monospace"
                            >
                              ₹{d.amount > 0 ? d.amount : ''}
                            </text>
                          </g>
                        );
                      })}
                    </>
                  );
                })()}
              </svg>
            </div>

            {/* X-Axis labels */}
            <div className="flex justify-between text-[9px] uppercase tracking-wider text-zinc-500 font-bold px-1.5 font-mono">
              {dailySpendData.map((d, idx) => (
                <span key={idx}>{d.label}</span>
              ))}
            </div>
          </div>
        )}

        {/* CHART 3: MONTHLY COMPARISON (Bar Chart) */}
        {activeChartTab === 'Monthly' && (
          <div className="space-y-4 flex-1 flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-white/40' : 'text-zinc-400'}`}>Monthly Run Rate</span>
              <span className="text-[10px] text-zinc-500">Jul represents logged spend so far</span>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-4 h-32 items-end">
              {monthlyData.map((m) => {
                const maxAmount = Math.max(...monthlyData.map((item) => item.amount), 1000);
                const barHeight = Math.round((m.amount / maxAmount) * 100);
                return (
                  <div key={m.name} className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[9px] font-bold font-mono">₹{m.amount.toLocaleString('en-IN')}</span>
                    {/* Animated visual bar columns */}
                    <div
                      className={`w-10 rounded-t-xl transition-all duration-500 ${
                        m.name === 'Jul'
                          ? 'bg-gradient-to-t from-indigo-600 to-indigo-400 shadow-lg shadow-indigo-500/20'
                          : (isDark ? 'bg-white/10' : 'bg-zinc-800')
                      }`}
                      style={{ height: `${Math.max(15, barHeight)}%` }}
                    ></div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">{m.name}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* CHART 4: CALENDAR HEATMAP (High spending days) */}
        {activeChartTab === 'Heatmap' && (
          <div className="space-y-4 flex-1 flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-white/40' : 'text-zinc-400'}`}>Spending Density (Past 21 Days)</span>
              <Info className="w-3.5 h-3.5 text-zinc-400" />
            </div>

            <div className="grid grid-cols-7 gap-1.5 py-4 justify-items-center">
              {heatmapData.map((block, idx) => {
                // Determine density color
                let colorClass = isDark ? 'bg-white/5 border-white/5' : 'bg-zinc-100 border-zinc-200';
                if (block.amount > 10000) {
                  colorClass = 'bg-rose-500 border-rose-400';
                } else if (block.amount > 5000) {
                  colorClass = 'bg-amber-500 border-amber-400';
                } else if (block.amount > 1000) {
                  colorClass = 'bg-indigo-500 border-indigo-400';
                } else if (block.amount > 0) {
                  colorClass = 'bg-emerald-500 border-emerald-400';
                }

                return (
                  <div
                    key={idx}
                    id={`heatmap-cell-${idx}`}
                    className={`w-6 h-6 rounded-md border flex items-center justify-center cursor-pointer transition hover:scale-110 ${colorClass}`}
                    title={`${block.date}: ₹${block.amount}`}
                  >
                    <span className="text-[8px] font-mono opacity-40 font-bold">
                      {new Date(block.date).getDate()}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Legend guide */}
            <div className={`flex justify-between items-center text-[8px] uppercase tracking-wider text-zinc-500 font-bold p-2.5 rounded-xl ${
              isDark ? 'bg-white/5' : 'bg-zinc-50'
            }`}>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-zinc-800 rounded"></span> ₹0</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-500 rounded"></span> &lt;₹1k</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-indigo-500 rounded"></span> &lt;₹5k</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-amber-500 rounded"></span> &lt;₹10k</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-rose-500 rounded"></span> &gt;₹10k</span>
            </div>
          </div>
        )}

        {/* CHART 5: PAYMENT SPLITS */}
        {activeChartTab === 'Payment' && (
          <div className="space-y-4 flex-1 flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isDark ? 'text-white/40' : 'text-zinc-400'}`}>Payment Channels</span>
              <span className="text-[10px] text-zinc-500 font-bold uppercase">Method distribution</span>
            </div>

            <div className="space-y-4 py-2">
              {paymentData.map((m) => (
                <div key={m.name} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold">{m.name}</span>
                    <span className="font-mono text-zinc-500">
                      ₹{m.value.toLocaleString('en-IN')} <span className="font-bold">({isNaN(m.percentage) ? 0 : m.percentage}%)</span>
                    </span>
                  </div>
                  {/* Progress filler bar */}
                  <div className={`w-full h-2 rounded-full overflow-hidden ${isDark ? 'bg-white/10' : 'bg-zinc-100'}`}>
                    <div
                      className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                      style={{ width: `${m.percentage || 0}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

    </div>
  );
};
