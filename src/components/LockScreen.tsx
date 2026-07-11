import React, { useState, useEffect } from 'react';
import { ShieldAlert, Fingerprint, Lock, Unlock, Key, MessageSquare, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LockScreenProps {
  onUnlock: () => void;
  correctPin: string;
  isDark: boolean;
  currentTimeStr: string;
}

export const LockScreen: React.FC<LockScreenProps> = ({
  onUnlock,
  correctPin,
  isDark,
  currentTimeStr
}) => {
  const [pinInput, setPinInput] = useState('');
  const [showKeypad, setShowKeypad] = useState(false);
  const [faceIdStatus, setFaceIdStatus] = useState<'idle' | 'scanning' | 'success' | 'failed'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  // Start Face ID simulation on mount
  useEffect(() => {
    setFaceIdStatus('scanning');
    const timer = setTimeout(() => {
      // Simulate successful Face ID after 1.8 seconds
      setFaceIdStatus('success');
      const unlockTimer = setTimeout(() => {
        onUnlock();
      }, 600);
      return () => clearTimeout(unlockTimer);
    }, 1800);

    return () => clearTimeout(timer);
  }, [onUnlock]);

  const handleKeyPress = (num: string) => {
    setErrorMsg('');
    if (pinInput.length < 4) {
      const nextInput = pinInput + num;
      setPinInput(nextInput);
      if (nextInput === correctPin) {
        setTimeout(() => {
          onUnlock();
        }, 150);
      } else if (nextInput.length === 4) {
        setTimeout(() => {
          setErrorMsg('Incorrect PIN. Try "1234"');
          setPinInput('');
        }, 300);
      }
    }
  };

  const handleBackspace = () => {
    setPinInput((prev) => prev.slice(0, -1));
  };

  const retryFaceId = () => {
    setFaceIdStatus('scanning');
    setErrorMsg('');
    setTimeout(() => {
      setFaceIdStatus('success');
      setTimeout(() => {
        onUnlock();
      }, 500);
    }, 1500);
  };

  return (
    <div className="absolute inset-0 flex flex-col justify-between p-6 z-40 overflow-hidden select-none"
      style={{
        backgroundImage: isDark
          ? 'radial-gradient(circle at top, #1e1b4b 0%, #020617 100%)'
          : 'radial-gradient(circle at top, #e0e7ff 0%, #f8fafc 100%)',
      }}
    >
      {/* TOP HEADER: Time & Lock Icon */}
      <div className="flex flex-col items-center mt-8 space-y-2 text-center">
        <AnimatePresence mode="wait">
          {faceIdStatus === 'success' ? (
            <motion.div
              key="unlock"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className={isDark ? 'text-indigo-400' : 'text-indigo-600'}
            >
              <Unlock className="w-6 h-6 animate-bounce" />
            </motion.div>
          ) : (
            <motion.div
              key="lock"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={isDark ? 'text-zinc-400' : 'text-zinc-600'}
            >
              <Lock className="w-5 h-5" />
            </motion.div>
          )}
        </AnimatePresence>

        <span className={`text-[12px] font-semibold uppercase tracking-widest ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
        </span>
        <h1 className={`text-6xl font-bold font-sans tracking-tighter ${isDark ? 'text-white' : 'text-zinc-900'}`}>
          {currentTimeStr}
        </h1>
      </div>

      {/* MID PANEL: Face ID Scan or Passcode Screen */}
      <div className="flex-1 flex flex-col items-center justify-center py-6">
        <AnimatePresence mode="wait">
          {!showKeypad ? (
            <motion.div
              key="face-id-card"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center space-y-6 w-full max-w-xs"
            >
              {/* Animated biometric face ring */}
              <div className="relative flex items-center justify-center w-24 h-24">
                {/* Pulsing ring */}
                <div className={`absolute inset-0 rounded-full border-2 border-dashed ${
                  faceIdStatus === 'success' ? 'border-emerald-500 animate-none' : 
                  faceIdStatus === 'scanning' ? 'border-indigo-400 animate-spin' : 'border-zinc-500'
                }`}></div>

                {/* Biometric Icon */}
                <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                  faceIdStatus === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 
                  faceIdStatus === 'scanning' ? 'bg-indigo-500/10 text-indigo-400 animate-pulse' : 'bg-zinc-800 text-zinc-400'
                }`}>
                  <Fingerprint className="w-10 h-10" />
                </div>
              </div>

              <div className="text-center">
                <p className={`text-sm font-semibold ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>
                  {faceIdStatus === 'scanning' && 'Face ID Scanning...'}
                  {faceIdStatus === 'success' && 'Unlocked with Face ID'}
                  {faceIdStatus === 'failed' && 'Face ID Failed'}
                </p>
                <p className={`text-xs mt-1 ${isDark ? 'text-zinc-400' : 'text-zinc-500'}`}>
                  {faceIdStatus === 'scanning' && 'Looking for your beautiful face'}
                  {faceIdStatus === 'success' && 'Opening Trackify...'}
                  {faceIdStatus === 'failed' && 'Please enter your device PIN'}
                </p>
              </div>

              {/* Simulated push notifications */}
              <div className="w-full space-y-2 mt-4">
                <div className={`p-3 rounded-2xl border text-left flex items-start gap-3 backdrop-blur-md ${
                  isDark ? 'bg-zinc-900/60 border-zinc-800 text-zinc-100' : 'bg-white/60 border-zinc-200 text-zinc-900'
                }`}>
                  <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white shrink-0">
                    <Bell className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-xs">Trackify Budget Suggestion</span>
                      <span className="text-[10px] text-zinc-400">Now</span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5 truncate">
                      Daily Safe Spend is ₹600. You spent ₹250 today, leaving ₹350!
                    </p>
                  </div>
                </div>

                <div className={`p-3 rounded-2xl border text-left flex items-start gap-3 backdrop-blur-md ${
                  isDark ? 'bg-zinc-900/60 border-zinc-800 text-zinc-100' : 'bg-white/60 border-zinc-200 text-zinc-900'
                }`}>
                  <div className="w-8 h-8 rounded-lg bg-cyan-500 flex items-center justify-center text-white shrink-0">
                    <ShieldAlert className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-xs">Savings Target Alert</span>
                      <span className="text-[10px] text-zinc-400">1h ago</span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5 truncate">
                      MacBook Pro savings is now at 40% (₹60,000 saved).
                    </p>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-4 pt-2">
                <button
                  id="btn-use-passcode"
                  onClick={() => setShowKeypad(true)}
                  className={`text-xs font-semibold py-1.5 px-3 rounded-full border transition flex items-center gap-1.5 ${
                    isDark ? 'border-zinc-800 bg-zinc-900/40 hover:bg-zinc-800' : 'border-zinc-200 bg-white/40 hover:bg-zinc-100'
                  }`}
                >
                  <Key className="w-3 h-3" />
                  Use Passcode
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="passcode-keypad"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center w-full max-w-xs"
            >
              <span className={`text-sm font-medium mb-4 ${isDark ? 'text-zinc-200' : 'text-zinc-800'}`}>
                Enter Passcode
              </span>

              {/* Dots indicating code length */}
              <div className="flex gap-4 mb-8">
                {[0, 1, 2, 3].map((idx) => (
                  <div
                    key={idx}
                    className={`w-3.5 h-3.5 rounded-full border transition-all duration-150 ${
                      pinInput.length > idx
                        ? (isDark ? 'bg-indigo-400 border-indigo-400 scale-110' : 'bg-indigo-600 border-indigo-600 scale-110')
                        : (isDark ? 'border-zinc-600 bg-transparent' : 'border-zinc-300 bg-transparent')
                    }`}
                  ></div>
                ))}
              </div>

              {/* Circle numbers key pad (mimicking iOS lockscreen) */}
              <div className="grid grid-cols-3 gap-y-4 gap-x-6">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                  <button
                    key={num}
                    id={`btn-pin-${num}`}
                    onClick={() => handleKeyPress(num)}
                    className={`w-14 h-14 rounded-full text-xl font-medium font-sans flex items-center justify-center transition active:bg-zinc-700/50 ${
                      isDark ? 'bg-zinc-800/40 text-white hover:bg-zinc-800' : 'bg-zinc-200/50 text-zinc-900 hover:bg-zinc-200'
                    }`}
                  >
                    {num}
                  </button>
                ))}
                {/* Backspace or empty */}
                <button
                  id="btn-face-id-fallback"
                  onClick={() => setShowKeypad(false)}
                  className={`text-xs font-semibold flex items-center justify-center hover:underline ${
                    isDark ? 'text-zinc-400' : 'text-zinc-500'
                  }`}
                >
                  Face ID
                </button>
                <button
                  id="btn-pin-0"
                  onClick={() => handleKeyPress('0')}
                  className={`w-14 h-14 rounded-full text-xl font-medium font-sans flex items-center justify-center transition active:bg-zinc-700/50 ${
                    isDark ? 'bg-zinc-800/40 text-white hover:bg-zinc-800' : 'bg-zinc-200/50 text-zinc-900 hover:bg-zinc-200'
                  }`}
                >
                  0
                </button>
                <button
                  id="btn-pin-delete"
                  onClick={handleBackspace}
                  className={`text-xs font-semibold flex items-center justify-center hover:underline ${
                    isDark ? 'text-zinc-400' : 'text-zinc-500'
                  }`}
                >
                  Delete
                </button>
              </div>

              {/* Error messages */}
              {errorMsg && (
                <p className="text-xs text-rose-500 mt-4 text-center font-medium font-mono animate-bounce">
                  {errorMsg}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* BOTTOM FOOTER: Hint */}
      <div className="text-center py-2 shrink-0 select-none">
        <p className={`text-[11px] uppercase tracking-wider ${isDark ? 'text-zinc-500' : 'text-zinc-400'}`}>
          Swipe up or use FaceID/PIN (1234)
        </p>
      </div>
    </div>
  );
};
