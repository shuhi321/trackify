import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowRight, Check, Scan, Smartphone, ChevronDown, Sparkles, Camera, Shield, Laptop, RefreshCw } from 'lucide-react';
import { Transaction } from '../types';

interface QuickModeSheetProps {
  isOpen: boolean;
  onClose: () => void;
  onAddTransaction: (tx: Transaction) => void;
  isDark: boolean;
}

export const QuickModeSheet: React.FC<QuickModeSheetProps> = ({
  isOpen,
  onClose,
  onAddTransaction,
  isDark
}) => {
  const [step, setStep] = useState<1 | 2 | 'save-expense' | 'pay-track' | 'scan-qr' | 'upi-pin' | 'success'>(1);
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food & Drinks');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Cash' | 'Credit Card' | 'Debit Card'>('UPI');
  const [paymentApp, setPaymentApp] = useState<'Google Pay' | 'PhonePe' | 'Paytm' | 'BHIM' | 'Amazon Pay' | 'Other'>('Google Pay');
  
  // Smart Pay States
  const [upiId, setUpiId] = useState('');
  const [merchantName, setMerchantName] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [aiDetectedCategory, setAiDetectedCategory] = useState('');
  const [aiConfidence, setAiConfidence] = useState(0);
  const [aiExplanation, setAiExplanation] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [rememberOption, setRememberOption] = useState<'Always' | 'Only This Time' | 'No'>('Always');
  
  // UPI Simulation State
  const [upiPin, setUpiPin] = useState('');
  const [pinError, setPinError] = useState('');

  const categories = [
    'Food & Drinks', 'Shopping', 'Travel', 'Bills', 'Rent', 'Health',
    'Entertainment', 'Education', 'Subscription', 'Investment', 'Business', 'Other'
  ];

  const paymentMethods: ('UPI' | 'Cash' | 'Credit Card' | 'Debit Card')[] = ['UPI', 'Cash', 'Credit Card', 'Debit Card'];
  const upiApps: ('Google Pay' | 'PhonePe' | 'Paytm' | 'BHIM' | 'Amazon Pay' | 'Other')[] = [
    'Google Pay', 'PhonePe', 'Paytm', 'BHIM', 'Amazon Pay', 'Other'
  ];

  // Reset states on opening
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setAmount('');
      setCategory('Food & Drinks');
      setPaymentMethod('UPI');
      setPaymentApp('Google Pay');
      setUpiId('');
      setMerchantName('');
      setUpiPin('');
      setPinError('');
      setAiDetectedCategory('');
    }
  }, [isOpen]);

  // Call the server endpoint for Gemini AI category detection
  const runAICategoryDetection = async (mName: string, uId: string) => {
    setAiLoading(true);
    try {
      const response = await fetch('/api/gemini/category-detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ merchant: mName, upiId: uId })
      });
      const data = await response.json();
      if (data.category) {
        setCategory(data.category);
        setAiDetectedCategory(data.category);
        setAiConfidence(data.confidence || 90);
        setAiExplanation(data.explanation || '');
        if (data.merchantPrettyName) {
          setMerchantName(data.merchantPrettyName);
        }
      }
    } catch (e) {
      console.error('Failed to run AI category check:', e);
      // Fallback
      setCategory('Food & Drinks');
    } finally {
      setAiLoading(false);
    }
  };

  const handleAmountKey = (val: string) => {
    if (val === '.' && amount.includes('.')) return;
    setAmount((prev) => prev + val);
  };

  const handleBackspace = () => {
    setAmount((prev) => prev.slice(0, -1));
  };

  const handleNextAmount = () => {
    const num = parseFloat(amount);
    if (!isNaN(num) && num > 0) {
      setStep(2);
    }
  };

  const handleSaveExpense = () => {
    const tx: Transaction = {
      id: 'tx-' + Date.now(),
      amount: parseFloat(amount),
      category: category,
      merchant: merchantName || 'Self / Local cash',
      description: 'Quick saved manual expense',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      paymentMethod: paymentMethod,
      paymentApp: paymentMethod === 'UPI' ? paymentApp : undefined,
      status: 'Success'
    };
    onAddTransaction(tx);
    setStep('success');
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  const handlePayAndTrackInit = () => {
    setStep('pay-track');
  };

  const startScanQR = () => {
    setStep('scan-qr');
    setIsScanning(true);
  };

  // Mock Scanning QR Options
  const simulateScanMerchant = (merchant: 'Starbucks' | 'Uber' | 'Netflix' | 'Swiggy' | 'Zomato') => {
    setIsScanning(false);
    let id = '';
    let name = '';
    if (merchant === 'Starbucks') {
      id = 'starbucks.bengaluru@okaxis';
      name = 'Starbucks India';
    } else if (merchant === 'Uber') {
      id = 'uber.rides@okaxis';
      name = 'Uber Cabs';
    } else if (merchant === 'Netflix') {
      id = 'netflix.subs@hdfcbank';
      name = 'Netflix Inc';
    } else if (merchant === 'Swiggy') {
      id = 'swiggy.orders@ybl';
      name = 'Swiggy Food';
    } else {
      id = 'zomato.pay@icici';
      name = 'Zomato delivery';
    }

    setUpiId(id);
    setMerchantName(name);
    setStep('pay-track');
    runAICategoryDetection(name, id);
  };

  const handleSmartPaySubmit = () => {
    if (!upiId) return;
    // Extract merchant name if empty
    if (!merchantName) {
      const parsedName = upiId.split('@')[0];
      setMerchantName(parsedName.charAt(0).toUpperCase() + parsedName.slice(1));
    }
    setStep('upi-pin');
  };

  const handleUpiPinKey = (val: string) => {
    if (upiPin.length < 6) {
      setUpiPin((prev) => prev + val);
    }
  };

  const handleUpiPinSubmit = () => {
    if (upiPin.length < 4) {
      setPinError('UPI PIN must be 4 or 6 digits');
      return;
    }
    // Success
    const tx: Transaction = {
      id: 'tx-' + Date.now(),
      amount: parseFloat(amount),
      category: category,
      merchant: merchantName,
      description: `UPI Smart Payment tracked to ${upiId}`,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      paymentMethod: 'UPI',
      paymentApp: paymentApp,
      status: 'Success'
    };
    onAddTransaction(tx);
    setStep('success');
    setTimeout(() => {
      onClose();
    }, 1800);
  };

  // Safe bottom sheet backdrop
  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      {/* Dynamic blurred iOS overlay backdrop */}
      <div 
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
      ></div>

      {/* Slide up sheet container */}
      <div className={`relative max-h-[75%] min-h-[50%] w-full rounded-t-[32px] border-t flex flex-col items-stretch shadow-[0_-15px_40px_rgba(0,0,0,0.4)] overflow-hidden z-10 transition-colors duration-300 ${
        isDark ? 'bg-zinc-900 border-zinc-800 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900'
      }`}>
        
        {/* iOS Grabber drag handle */}
        <div className="h-[28px] flex items-center justify-center shrink-0">
          <div className={`w-[36px] h-[5px] rounded-full ${isDark ? 'bg-zinc-700' : 'bg-zinc-300'}`}></div>
        </div>

        {/* Floating Sheet Close */}
        <button
          id="btn-close-quick-sheet"
          onClick={onClose}
          className={`absolute top-4 right-4 p-1.5 rounded-full border transition ${
            isDark ? 'border-zinc-800 hover:bg-zinc-800 text-zinc-400' : 'border-zinc-200 hover:bg-zinc-100 text-zinc-500'
          }`}
        >
          <X className="w-4 h-4" />
        </button>

        {/* STEPPED CONTENT SCROLLER */}
        <div className="flex-1 overflow-y-auto px-6 pb-6 flex flex-col">
          <AnimatePresence mode="wait">
            
            {/* STEP 1: ENTER AMOUNT */}
            {step === 1 && (
              <motion.div
                key="step-1"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1 flex flex-col justify-between"
              >
                <div className="text-center mt-2">
                  <span className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold">Trackify Quick Mode</span>
                  <h2 className={`text-lg font-bold mt-1 ${isDark ? 'text-zinc-100' : 'text-zinc-800'}`}>How much did you spend?</h2>
                </div>

                {/* Amount Output Block */}
                <div className="my-6 text-center">
                  <div className={`text-4xl font-extrabold font-sans tracking-tight min-h-[50px] flex items-center justify-center`}>
                    <span className="text-indigo-500 mr-1 text-3xl">₹</span>
                    {amount ? (
                      <span className="text-4xl font-black">{amount}</span>
                    ) : (
                      <span className={`text-4xl font-thin ${isDark ? 'text-zinc-700' : 'text-zinc-300'}`}>0</span>
                    )}
                    <span className="w-[3px] h-8 bg-indigo-500 ml-1 animate-pulse"></span>
                  </div>
                </div>

                {/* Custom One-Hand friendly keyboard built directly on the bottom sheet */}
                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((val) => (
                      <button
                        key={val}
                        id={`btn-kb-${val}`}
                        onClick={() => handleAmountKey(val)}
                        className={`py-3 rounded-xl font-bold font-sans text-lg transition active:scale-95 ${
                          isDark ? 'bg-zinc-800/40 text-white hover:bg-zinc-800' : 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200'
                        }`}
                      >
                        {val}
                      </button>
                    ))}
                    <button
                      id="btn-kb-dot"
                      onClick={() => handleAmountKey('.')}
                      className={`py-3 rounded-xl font-bold font-sans text-lg transition ${
                        isDark ? 'bg-zinc-800/40 text-white hover:bg-zinc-800' : 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200'
                      }`}
                    >
                      .
                    </button>
                    <button
                      id="btn-kb-0"
                      onClick={() => handleAmountKey('0')}
                      className={`py-3 rounded-xl font-bold font-sans text-lg transition ${
                        isDark ? 'bg-zinc-800/40 text-white hover:bg-zinc-800' : 'bg-zinc-100 text-zinc-900 hover:bg-zinc-200'
                      }`}
                    >
                      0
                    </button>
                    <button
                      id="btn-kb-back"
                      onClick={handleBackspace}
                      className={`py-3 rounded-xl font-bold font-sans text-sm transition text-zinc-500 hover:text-zinc-400 active:scale-95 flex items-center justify-center`}
                    >
                      DEL
                    </button>
                  </div>

                  <button
                    id="btn-amount-next"
                    disabled={!amount || parseFloat(amount) <= 0}
                    onClick={handleNextAmount}
                    className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-extrabold text-sm rounded-xl hover:from-indigo-500 hover:to-indigo-400 disabled:opacity-30 flex items-center justify-center gap-1 transition shadow-lg"
                  >
                    NEXT
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 2: CHOOSE ACTION */}
            {step === 2 && (
              <motion.div
                key="step-2"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex-1 flex flex-col justify-center py-6 space-y-6"
              >
                <div className="text-center">
                  <span className={`text-[10px] uppercase font-bold tracking-widest ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>Amount Confirmed</span>
                  <h1 className="text-5xl font-black text-indigo-500 font-sans tracking-tight mt-1">₹{amount}</h1>
                  <p className={`text-xs mt-1 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>What do you want to do with this transaction?</p>
                </div>

                <div className="space-y-3 pt-4 w-full">
                  {/* Action 1: Save Expense */}
                  <button
                    id="btn-quick-save"
                    onClick={() => setStep('save-expense')}
                    className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-all hover:scale-[1.02] ${
                      isDark 
                        ? 'bg-zinc-800/40 border-zinc-800 hover:bg-zinc-800/70 text-zinc-100' 
                        : 'bg-zinc-50 border-zinc-200 hover:bg-zinc-100 text-zinc-900'
                    }`}
                  >
                    <div>
                      <h3 className="font-bold text-sm">Save Expense</h3>
                      <p className={`text-[11px] ${isDark ? 'text-zinc-400' : 'text-zinc-500'} mt-0.5`}>
                        Log cash/card payments, old UPI transactions, or bills.
                      </p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-zinc-400" />
                  </button>

                  {/* Action 2: Pay & Track */}
                  <button
                    id="btn-quick-pay-track"
                    onClick={handlePayAndTrackInit}
                    className="w-full p-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-white text-left flex items-center justify-between transition-all hover:scale-[1.02] shadow-xl"
                  >
                    <div>
                      <h3 className="font-bold text-sm">Pay & Track</h3>
                      <p className="text-[11px] text-indigo-100 mt-0.5">
                        Initiate a fast, tracked UPI transfer instantly.
                      </p>
                    </div>
                    <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
                  </button>
                </div>

                <button
                  id="btn-action-back"
                  onClick={() => setStep(1)}
                  className={`text-xs font-semibold hover:underline self-center mt-2 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}
                >
                  Change Amount
                </button>
              </motion.div>
            )}

            {/* OPTION 1: SAVE EXPENSE FORM */}
            {step === 'save-expense' && (
              <motion.div
                key="save-expense"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div>
                    <h2 className="text-base font-bold">Manual Expense Log</h2>
                    <p className={`text-[11px] ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>₹{amount} • Choose category & method</p>
                  </div>

                  {/* Category Selection Grid */}
                  <div>
                    <label className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      Select Category
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 mt-1.5 max-h-[160px] overflow-y-auto pr-1">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          id={`btn-cat-${cat.replace(/\s+/g, '-')}`}
                          onClick={() => setCategory(cat)}
                          className={`py-2 px-1 text-[11px] rounded-lg text-center transition font-semibold truncate ${
                            category === cat
                              ? 'bg-indigo-600 text-white'
                              : (isDark ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200')
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Payment Method Selector */}
                  <div>
                    <label className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      Payment Method
                    </label>
                    <div className="grid grid-cols-4 gap-1.5 mt-1.5">
                      {paymentMethods.map((m) => (
                        <button
                          key={m}
                          id={`btn-pm-${m}`}
                          onClick={() => setPaymentMethod(m)}
                          className={`py-2 text-[11px] rounded-lg font-semibold text-center transition ${
                            paymentMethod === m
                              ? 'bg-indigo-600 text-white'
                              : (isDark ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700' : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200')
                          }`}
                        >
                          {m}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* If UPI, show payment App selection */}
                  {paymentMethod === 'UPI' && (
                    <div>
                      <label className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                        UPI Application
                      </label>
                      <div className="grid grid-cols-3 gap-1.5 mt-1.5">
                        {upiApps.map((app) => (
                          <button
                            key={app}
                            id={`btn-pa-${app.replace(/\s+/g, '-')}`}
                            onClick={() => setPaymentApp(app)}
                            className={`py-2 text-[10px] rounded-lg font-semibold text-center transition ${
                              paymentApp === app
                                ? 'bg-indigo-600/20 border border-indigo-500 text-indigo-400'
                                : (isDark ? 'bg-zinc-800 border border-transparent text-zinc-300 hover:bg-zinc-700' : 'bg-zinc-100 border border-transparent text-zinc-700 hover:bg-zinc-200')
                            }`}
                          >
                            {app}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Optional Merchant Name */}
                  <div>
                    <label className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                      Merchant / Recipient
                    </label>
                    <input
                      type="text"
                      id="inp-save-merchant"
                      placeholder="e.g. Starbucks, Swiggy, Groceries (Optional)"
                      value={merchantName}
                      onChange={(e) => setMerchantName(e.target.value)}
                      className={`w-full mt-1.5 p-2 text-xs rounded-lg border focus:outline-none focus:border-indigo-500 ${
                        isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-zinc-50 border-zinc-200 text-black'
                      }`}
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    id="btn-save-expense-back"
                    onClick={() => setStep(2)}
                    className={`flex-1 py-3 text-xs font-bold rounded-xl border transition ${
                      isDark ? 'border-zinc-800 hover:bg-zinc-800 text-zinc-300' : 'border-zinc-200 hover:bg-zinc-100 text-zinc-700'
                    }`}
                  >
                    Back
                  </button>
                  <button
                    id="btn-save-expense-submit"
                    onClick={handleSaveExpense}
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow transition"
                  >
                    Save Expense
                  </button>
                </div>
              </motion.div>
            )}

            {/* OPTION 2: SMART PAY SYSTEM */}
            {step === 'pay-track' && (
              <motion.div
                key="pay-track"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-base font-bold">Trackify Smart Pay</h2>
                      <p className={`text-[11px] ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>Amount: ₹{amount}</p>
                    </div>
                    {/* Scan QR Button */}
                    <button
                      id="btn-init-scan-qr"
                      onClick={startScanQR}
                      className="py-1.5 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold flex items-center gap-1 shadow-md transition"
                    >
                      <Scan className="w-3.5 h-3.5" />
                      Scan QR
                    </button>
                  </div>

                  {/* UPI Form */}
                  <div className="space-y-3">
                    <div>
                      <label className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                        Enter UPI ID
                      </label>
                      <input
                        type="text"
                        id="inp-upi-id"
                        placeholder="e.g. coffee@okaxis, merchant@upi"
                        value={upiId}
                        onChange={(e) => {
                          setUpiId(e.target.value);
                          // Auto detect some merchant name
                          if (e.target.value.includes('@')) {
                            const root = e.target.value.split('@')[0];
                            setMerchantName(root.charAt(0).toUpperCase() + root.slice(1));
                          }
                        }}
                        className={`w-full mt-1 p-2.5 text-xs rounded-lg border focus:outline-none focus:border-indigo-500 ${
                          isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-zinc-50 border-zinc-200 text-black'
                        }`}
                      />
                    </div>

                    {upiId && (
                      <div className={`p-2.5 rounded-lg border border-indigo-500/10 flex items-center justify-between ${
                        isDark ? 'bg-indigo-500/5' : 'bg-indigo-50/50'
                      }`}>
                        <div className="flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                          <span className="text-[10px] font-medium">Auto AI Categorizer</span>
                        </div>
                        <button
                          id="btn-trigger-ai-recog"
                          onClick={() => runAICategoryDetection(merchantName, upiId)}
                          disabled={aiLoading}
                          className="text-[10px] text-indigo-500 hover:underline font-bold"
                        >
                          {aiLoading ? 'Analyzing...' : 'Detect'}
                        </button>
                      </div>
                    )}

                    {/* Show Detected Category with AI ground rule override */}
                    {category && (
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <label className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                            Detected Category (AI)
                          </label>
                          {aiConfidence > 0 && (
                            <span className="text-[9px] text-indigo-400 font-mono font-bold">Confidence {aiConfidence}%</span>
                          )}
                        </div>
                        
                        <div className="relative">
                          <select
                            id="sel-detected-category"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className={`w-full p-2 text-xs rounded-lg border appearance-none focus:outline-none ${
                              isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-zinc-50 border-zinc-200 text-black'
                            }`}
                          >
                            {categories.map((c) => (
                              <option key={c} value={c}>{c}</option>
                            ))}
                          </select>
                          <ChevronDown className="w-4 h-4 absolute right-2.5 top-2.5 text-zinc-400 pointer-events-none" />
                        </div>

                        {aiExplanation && (
                          <p className="text-[10px] italic text-indigo-400/80 mt-0.5">{aiExplanation}</p>
                        )}
                      </div>
                    )}

                    {/* Ask "Remember this?" */}
                    {upiId && (
                      <div className="space-y-1 mt-2">
                        <span className={`text-[10px] font-semibold text-zinc-400`}>Remember this AI mapping?</span>
                        <div className="grid grid-cols-3 gap-1">
                          {(['Always', 'Only This Time', 'No'] as const).map((opt) => (
                            <button
                              key={opt}
                              id={`btn-remember-${opt.replace(/\s+/g, '-')}`}
                              onClick={() => setRememberOption(opt)}
                              className={`py-1 text-[9px] rounded font-bold border transition ${
                                rememberOption === opt
                                  ? 'bg-indigo-600 border-indigo-500 text-white'
                                  : (isDark ? 'bg-zinc-800/40 border-zinc-800 text-zinc-400 hover:bg-zinc-800' : 'bg-zinc-100 border-zinc-200 text-zinc-600 hover:bg-zinc-200')
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Dropdown for UPI paying app - ALWAYS VISIBLE */}
                    <div>
                      <label className={`text-[11px] font-bold uppercase tracking-wider ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                        Pay With (Select UPI App)
                      </label>
                      <div className="relative mt-1">
                        <select
                          id="sel-payment-app"
                          value={paymentApp}
                          onChange={(e) => setPaymentApp(e.target.value as any)}
                          className={`w-full p-2.5 text-xs rounded-lg border appearance-none focus:outline-none ${
                            isDark ? 'bg-zinc-800 border-zinc-700 text-white' : 'bg-zinc-50 border-zinc-200 text-black'
                          }`}
                        >
                          {upiApps.map((app) => (
                            <option key={app} value={app}>{app}</option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 absolute right-2.5 top-3.5 text-zinc-400 pointer-events-none" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex gap-3">
                  <button
                    id="btn-pay-track-back"
                    onClick={() => setStep(2)}
                    className={`flex-1 py-3 text-xs font-bold rounded-xl border transition ${
                      isDark ? 'border-zinc-800 hover:bg-zinc-800 text-zinc-300' : 'border-zinc-200 hover:bg-zinc-100 text-zinc-700'
                    }`}
                  >
                    Back
                  </button>
                  <button
                    id="btn-smart-pay-now"
                    onClick={handleSmartPaySubmit}
                    disabled={!upiId}
                    className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow transition"
                  >
                    PAY NOW
                  </button>
                </div>
              </motion.div>
            )}

            {/* SUBMODE: SCAN QR CAMERA VIEW */}
            {step === 'scan-qr' && (
              <motion.div
                key="scan-qr"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex-1 flex flex-col justify-between"
              >
                <div>
                  <h2 className="text-base font-bold">Simulated QR Scanner</h2>
                  <p className={`text-[11px] ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>Trackify Secure Scanner Lens</p>
                </div>

                {/* Camera Viewport Simulation */}
                <div className="relative my-4 aspect-video bg-black rounded-xl border border-zinc-700 overflow-hidden flex flex-col items-center justify-center p-4">
                  {/* Glowing scan horizontal line animation */}
                  <div className="absolute left-0 right-0 h-[2px] bg-cyan-400 animate-pulse top-1/2"></div>
                  
                  {/* QR view borders */}
                  <div className="absolute top-6 left-6 w-6 h-6 border-t-2 border-l-2 border-cyan-400"></div>
                  <div className="absolute top-6 right-6 w-6 h-6 border-t-2 border-r-2 border-cyan-400"></div>
                  <div className="absolute bottom-6 left-6 w-6 h-6 border-b-2 border-l-2 border-cyan-400"></div>
                  <div className="absolute bottom-6 right-6 w-6 h-6 border-b-2 border-r-2 border-cyan-400"></div>

                  <Camera className="w-8 h-8 text-zinc-500 animate-pulse" />
                  <span className="text-[10px] text-zinc-400 mt-2 text-center">Point camera at UPI QR Code</span>

                  <div className="absolute bottom-2 left-2 right-2 flex gap-1 bg-zinc-950/80 p-1.5 rounded-lg">
                    <span className="text-[8px] text-zinc-400 font-bold shrink-0 self-center">MOCK TARGETS:</span>
                    <div className="flex gap-1 overflow-x-auto">
                      {(['Starbucks', 'Uber', 'Netflix', 'Swiggy', 'Zomato'] as const).map((m) => (
                        <button
                          key={m}
                          id={`btn-mock-scan-${m}`}
                          onClick={() => simulateScanMerchant(m)}
                          className="bg-indigo-600 hover:bg-indigo-500 text-white text-[8px] py-1 px-1.5 rounded font-mono font-bold whitespace-nowrap"
                        >
                          Scan {m}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center bg-zinc-800/20 p-2 border border-dashed border-zinc-700 rounded-lg">
                  <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-[9px] text-zinc-400 flex-1 ml-2">
                    Scanning extracts the Merchant Name & UPI ID securely. Technical intent is created on your device.
                  </span>
                </div>

                <button
                  id="btn-scan-qr-back"
                  onClick={() => setStep('pay-track')}
                  className={`w-full mt-4 py-2 text-xs font-bold rounded-xl border transition ${
                    isDark ? 'border-zinc-800 hover:bg-zinc-800 text-zinc-300' : 'border-zinc-200 hover:bg-zinc-100 text-zinc-700'
                  }`}
                >
                  Cancel QR Scan
                </button>
              </motion.div>
            )}

            {/* SUBMODE: MOCK UPI PIN SCREEN */}
            {step === 'upi-pin' && (
              <motion.div
                key="upi-pin"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex-1 flex flex-col justify-between"
              >
                <div className="text-center">
                  <span className="text-[9px] uppercase tracking-widest text-zinc-500 font-bold">Secure Gateway</span>
                  <h3 className="text-sm font-extrabold text-zinc-300 flex items-center justify-center gap-1.5 mt-1">
                    <Smartphone className="w-4 h-4 text-indigo-400" />
                    Enter UPI PIN in {paymentApp}
                  </h3>
                  <p className="text-[10px] text-zinc-400 mt-1">Paying ₹{amount} to {merchantName}</p>
                </div>

                {/* PIN Input Dots */}
                <div className="flex flex-col items-center my-4 space-y-2">
                  <div className="flex gap-3 justify-center">
                    {[0, 1, 2, 3, 4, 5].map((idx) => (
                      <div
                        key={idx}
                        className={`w-3.5 h-3.5 rounded-full border transition-all duration-150 ${
                          upiPin.length > idx
                            ? 'bg-indigo-400 border-indigo-400 scale-110'
                            : 'border-zinc-600 bg-transparent'
                        }`}
                      ></div>
                    ))}
                  </div>
                  {pinError && <span className="text-[10px] text-rose-500 font-semibold">{pinError}</span>}
                </div>

                {/* iOS UPI Keypad */}
                <div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((val) => (
                      <button
                        key={val}
                        id={`btn-upi-pin-${val}`}
                        onClick={() => handleUpiPinKey(val)}
                        className="py-2.5 bg-zinc-800/40 hover:bg-zinc-800 text-white font-bold rounded-xl text-sm transition"
                      >
                        {val}
                      </button>
                    ))}
                    <button
                      id="btn-upi-pin-del"
                      onClick={() => setUpiPin((prev) => prev.slice(0, -1))}
                      className="py-2.5 text-xs text-zinc-500 font-bold"
                    >
                      DEL
                    </button>
                    <button
                      id="btn-upi-pin-0"
                      onClick={() => handleUpiPinKey('0')}
                      className="py-2.5 bg-zinc-800/40 hover:bg-zinc-800 text-white font-bold rounded-xl text-sm"
                    >
                      0
                    </button>
                    <button
                      id="btn-upi-pin-ok"
                      onClick={handleUpiPinSubmit}
                      className="py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs"
                    >
                      OK
                    </button>
                  </div>
                </div>

                {/* Safety Warning */}
                <div className="mt-4 p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-center text-[9px] text-zinc-400">
                  ⚠️ <b>Security Sandbox Protection</b>: Trackify strictly respects your privacy. We NEVER store or transmit your Bank Password, UPI PIN, or sensitive financial keys.
                </div>

                <button
                  id="btn-upi-pin-back"
                  onClick={() => setStep('pay-track')}
                  className="text-xs text-zinc-500 font-bold mt-2 hover:underline self-center"
                >
                  Back to Details
                </button>
              </motion.div>
            )}

            {/* STEP: SUCCESS ANIMATION */}
            {step === 'success' && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-8"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center animate-bounce">
                  <Check className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Transaction Saved</h3>
                  <p className="text-xs text-emerald-400 font-semibold mt-1">Payment Tracked ✓</p>
                  <p className={`text-[10px] mt-1 ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>Closing Quick mode...</p>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
