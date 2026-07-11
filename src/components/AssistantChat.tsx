import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Trash2, Cpu, Brain, AlertCircle, HelpCircle } from 'lucide-react';
import { Transaction, BudgetConfig, AIInsight } from '../types';

interface AssistantChatProps {
  transactions: Transaction[];
  budgetConfig: BudgetConfig;
  chatMessages: any[];
  onUpdateChatMessages: (messages: any[]) => void;
  isDark: boolean;
}

export const AssistantChat: React.FC<AssistantChatProps> = ({
  transactions,
  budgetConfig,
  chatMessages,
  onUpdateChatMessages,
  isDark
}) => {
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeInsights, setActiveInsights] = useState<AIInsight[]>([
    {
      id: 'ins-1',
      title: 'Food spend up 25%',
      description: 'You spent ₹2,500 on Swiggy and Starbucks this week. Limiting eating out can save ₹1,500.',
      category: 'warning',
      date: new Date().toISOString()
    },
    {
      id: 'ins-2',
      title: 'Save ₹5,000 more',
      description: 'Your balance allows shifting ₹5,000 to the MacBook Goal to reach targets 1 month faster.',
      category: 'tip',
      date: new Date().toISOString()
    }
  ]);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    const userMsg = {
      id: 'msg-' + Date.now(),
      role: 'user',
      content: inputText
    };

    const updatedHistory = [...chatMessages, userMsg];
    onUpdateChatMessages(updatedHistory);
    setInputText('');
    setLoading(true);

    try {
      // Calculate simple stats to feed into AI
      const totalSpent = transactions.reduce((acc, curr) => acc + curr.amount, 0);
      const remainingMoney = budgetConfig.monthlyIncome - totalSpent;
      const daysInMonth = 30;
      const today = new Date().getDate();
      const daysRemaining = Math.max(1, daysInMonth - today + 1);
      const leftForVariable = Math.max(0, budgetConfig.monthlyIncome - remainingMoney);
      const safeDailySpend = Math.round(leftForVariable / daysRemaining);

      const response = await fetch('/api/gemini/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedHistory,
          transactions: transactions,
          budgetConfig: budgetConfig,
          stats: {
            totalSpent,
            remainingMoney,
            safeDailySpend
          }
        })
      });

      const data = await response.json();
      if (data.text) {
        onUpdateChatMessages([
          ...updatedHistory,
          {
            id: 'msg-ai-' + Date.now(),
            role: 'assistant',
            content: data.text
          }
        ]);
        if (data.insights && data.insights.length > 0) {
          setActiveInsights(data.insights);
        }
      }
    } catch (error) {
      console.error('Advisor chat failed:', error);
      // Fallback message
      onUpdateChatMessages([
        ...updatedHistory,
        {
          id: 'msg-err-' + Date.now(),
          role: 'assistant',
          content: '⚠️ I had trouble connecting to the Trackify server. Please configure your GEMINI_API_KEY inside the secrets panel to try live AI capabilities!'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleResetChat = () => {
    const initial = [
      {
        id: 'msg-1',
        role: 'assistant',
        content: '👋 Hello! I am your **Trackify Intelligent Financial Assistant**. Let us make sure *"every rupee has a purpose before it disappears"*.'
      }
    ];
    onUpdateChatMessages(initial);
  };

  return (
    <div className="flex-1 flex flex-col items-stretch p-4 overflow-hidden relative">
      
      {/* INSIGHTS SUB-PANEL */}
      <div className="space-y-2 shrink-0 mb-3">
        <span className="text-[9px] uppercase font-bold tracking-widest text-zinc-400 block flex items-center gap-1.5">
          <Brain className="w-3.5 h-3.5 text-indigo-400" />
          Proactive AI Warnings & Tips
        </span>

        <div className="flex gap-2.5 overflow-x-auto pb-1.5 scrollbar-none select-none">
          {activeInsights.map((ins) => (
            <div
              key={ins.id}
              className={`p-3.5 rounded-[20px] border w-[220px] shrink-0 text-left space-y-1.5 transition-all duration-300 ${
                ins.category === 'warning'
                  ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                  : 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span className="text-[10px] font-bold uppercase tracking-wider truncate">{ins.title}</span>
              </div>
              <p className={`text-[10px] leading-relaxed line-clamp-2 ${isDark ? 'text-zinc-300' : 'text-zinc-600'}`}>
                {ins.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* CHAT BUBBLE BODY */}
      <div className={`flex-1 rounded-[28px] border p-4 overflow-y-auto space-y-4 mb-3.5 flex flex-col transition-all duration-300 ${
        isDark ? 'bg-black/20 border-white/10' : 'bg-white border-zinc-100 shadow-[0_8px_30px_rgba(0,0,0,0.02)]'
      }`}>
        {chatMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col max-w-[85%] transition-all duration-300 ${
              msg.role === 'user' ? 'self-end' : 'self-start'
            }`}
          >
            <div className={`p-3.5 rounded-[20px] text-xs leading-relaxed transition-all duration-300 ${
              msg.role === 'user'
                ? (isDark ? 'bg-white text-black font-medium' : 'bg-zinc-900 text-white')
                : (isDark ? 'bg-white/5 border border-white/10 text-zinc-100' : 'bg-zinc-50 border border-zinc-100 text-zinc-800')
            }`}>
              {/* Parse standard markdown block elements natively */}
              <div className="space-y-1.5">
                {msg.content.split('\n').map((line: string, index: number) => {
                  if (line.trim().startsWith('*')) {
                    return <li key={index} className="ml-3 list-disc text-[11px] leading-relaxed">{line.replace(/^\*\s*/, '')}</li>;
                  }
                  if (line.trim().startsWith('###')) {
                    return <h4 key={index} className="font-bold mt-1 text-xs text-indigo-400 uppercase tracking-wider">{line.replace(/^###\s*/, '')}</h4>;
                  }
                  return <p key={index} className="text-[11px] leading-relaxed">{line}</p>;
                })}
              </div>
            </div>
          </div>
        ))}

        {loading && (
          <div className={`flex items-center gap-2.5 self-start rounded-[18px] p-3.5 text-xs transition duration-300 border ${
            isDark ? 'bg-white/5 border-white/10 text-zinc-400' : 'bg-zinc-50 border-zinc-100 text-zinc-600'
          }`}>
            <Cpu className="w-4 h-4 animate-spin text-indigo-400" />
            <span className="font-bold uppercase tracking-wider text-[9px]">AI Thinking...</span>
          </div>
        )}
        <div ref={chatEndRef}></div>
      </div>

      {/* CHAT CONTROLLER INPUT */}
      <form onSubmit={handleSendMessage} className="flex gap-2.5 shrink-0">
        <button
          id="btn-reset-chat"
          type="button"
          onClick={handleResetChat}
          title="Clear chat history"
          className={`p-3 rounded-xl border transition-all duration-300 active:scale-95 ${
            isDark 
              ? 'bg-white/5 border-white/10 text-zinc-400 hover:text-rose-400' 
              : 'bg-zinc-50 border-zinc-200 text-zinc-400 hover:text-rose-600'
          }`}
        >
          <Trash2 className="w-4 h-4" />
        </button>

        <input
          type="text"
          id="inp-chat-message"
          placeholder="Ask AI Advisor about your budgets..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className={`flex-1 px-4 py-3 text-xs rounded-xl border focus:outline-none transition-all duration-300 ${
            isDark 
              ? 'bg-black/40 border-white/10 text-white focus:border-white/20' 
              : 'bg-zinc-50 border-zinc-200 text-black focus:border-zinc-300'
          }`}
        />

        <button
          id="btn-chat-send"
          type="submit"
          disabled={!inputText.trim() || loading}
          className={`p-3 rounded-xl transition-all duration-300 active:scale-95 disabled:opacity-30 ${
            isDark
              ? 'bg-white text-black font-bold hover:bg-white/90'
              : 'bg-zinc-900 text-white font-bold hover:bg-zinc-800'
          }`}
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
};
