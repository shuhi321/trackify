import React, { useState, useEffect } from 'react';
import { Smartphone, RotateCw, Moon, Sun, Lock, Unlock, Zap, HelpCircle } from 'lucide-react';

interface IPhoneFrameProps {
  children: React.ReactNode;
  isDark: boolean;
  setIsDark: (dark: boolean) => void;
  onPowerTap: () => void;
  onTripleTap: () => void;
  isLocked: boolean;
  currentTimeStr: string;
}

export const IPhoneFrame: React.FC<IPhoneFrameProps> = ({
  children,
  isDark,
  setIsDark,
  onPowerTap,
  onTripleTap,
  isLocked,
  currentTimeStr
}) => {
  const [batteryPercent, setBatteryPercent] = useState(88);
  const [isCharging, setIsCharging] = useState(false);

  useEffect(() => {
    // Mimic slight battery discharge/charge over time
    const interval = setInterval(() => {
      setBatteryPercent((prev) => {
        if (prev <= 5) return 99;
        return prev - 1;
      });
    }, 180000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col lg:flex-row items-center justify-center gap-10 p-4 max-w-7xl mx-auto w-full select-none">
      {/* LEFT COLUMN: Hardware / Sandbox Controls Panel */}
      <div className="flex flex-col w-full lg:w-80 bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-2xl p-6 shadow-2xl space-y-6">
        <div>
          <h2 className="text-xl font-bold font-sans tracking-tight bg-gradient-to-r from-indigo-400 to-cyan-400 bg-clip-text text-transparent">
            Trackify Sandbox
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Simulate hardware and iOS events in the AI Studio environment.
          </p>
        </div>

        {/* 1. Triple Tap Quickmode Controller */}
        <div className="bg-zinc-800/50 border border-indigo-500/20 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-indigo-400">
            <Zap className="w-5 h-5 animate-pulse" />
            <span className="font-semibold text-sm">Triple Back Tap Action</span>
          </div>
          <p className="text-xs text-zinc-300">
            In iOS, triple tapping the back of your iPhone triggers the custom Trackify Quick Entry sheet.
          </p>
          <button
            id="btn-triple-back-tap"
            onClick={onTripleTap}
            className="w-full py-2.5 px-4 bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 active:scale-95 text-white text-xs font-bold rounded-lg shadow-lg flex items-center justify-center gap-2 transition"
          >
            <Smartphone className="w-4 h-4" />
            Simulate Triple Back Tap
          </button>
        </div>

        {/* 2. Hardware Buttons */}
        <div className="space-y-3">
          <span className="text-xs font-semibold uppercase text-zinc-400 tracking-wider">Device Hardware</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              id="btn-lock-device"
              onClick={onPowerTap}
              className="py-2 px-3 bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-xs text-zinc-200 font-medium rounded-lg border border-zinc-700 flex items-center justify-center gap-2 transition"
            >
              {isLocked ? <Unlock className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
              Power Button
            </button>
            <button
              id="btn-toggle-theme"
              onClick={() => setIsDark(!isDark)}
              className="py-2 px-3 bg-zinc-800 hover:bg-zinc-700 active:scale-95 text-xs text-zinc-200 font-medium rounded-lg border border-zinc-700 flex items-center justify-center gap-2 transition"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-400" />}
              {isDark ? 'Light Screen' : 'Dark Screen'}
            </button>
          </div>
        </div>

        {/* 3. Simulated Sensors */}
        <div className="space-y-2 bg-zinc-950/60 p-4 rounded-xl text-xs space-y-3">
          <span className="font-semibold text-zinc-300">Active Sensors Status</span>
          <div className="flex justify-between items-center text-zinc-400">
            <span>Biometrics (Face ID)</span>
            <span className="text-emerald-400 flex items-center gap-1 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              READY
            </span>
          </div>
          <div className="flex justify-between items-center text-zinc-400">
            <span>Camera (OCR Scanner)</span>
            <span className="text-cyan-400 flex items-center gap-1 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
              STANDBY
            </span>
          </div>
          <div className="flex justify-between items-center text-zinc-400">
            <span>Local DB (SQLite Mock)</span>
            <span className="text-emerald-400 flex items-center gap-1 font-mono">ENCRYPTED</span>
          </div>
          <div className="flex justify-between items-center text-zinc-400">
            <span>Shortcuts & Intents</span>
            <span className="text-indigo-400 font-mono">INTEGRATED</span>
          </div>
        </div>

        {/* 4. Tips & Hints */}
        <div className="text-xs text-zinc-500 flex gap-2">
          <HelpCircle className="w-4 h-4 shrink-0 text-zinc-400" />
          <span>
            Set your Gemini Key in <b>Secrets</b> to try live AI Category scans & intelligent chat insights!
          </span>
        </div>
      </div>

      {/* RIGHT COLUMN: iPhone Hardware Mockup Frame */}
      <div className="relative">
        {/* Physical volume and power button bumps on the frame outer boundary */}
        {/* Ring switcher bump */}
        <div className="absolute top-[120px] -left-[3px] w-[3px] h-[30px] bg-zinc-600 rounded-r shadow"></div>
        {/* Volume up */}
        <div className="absolute top-[170px] -left-[3px] w-[3px] h-[50px] bg-zinc-600 rounded-r shadow"></div>
        {/* Volume down */}
        <div className="absolute top-[230px] -left-[3px] w-[3px] h-[50px] bg-zinc-600 rounded-r shadow"></div>
        {/* Power switch button bump */}
        <div className="absolute top-[190px] -right-[3px] w-[3px] h-[65px] bg-zinc-600 rounded-l shadow"></div>

        {/* Main Phone Boundary */}
        <div className="relative w-[390px] h-[812px] rounded-[55px] p-[10px] bg-gradient-to-b from-zinc-700 to-zinc-900 border-[6px] border-zinc-800 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col items-stretch">
          {/* Inner glass bezel ring */}
          <div className={`absolute inset-0 rounded-[44px] border-[1.5px] border-white/10 pointer-events-none z-50`}></div>

          {/* SCREEN AREA */}
          <div className={`relative flex-1 rounded-[44px] overflow-hidden flex flex-col items-stretch ${isDark ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'} transition-colors duration-300`}>
            
            {/* iOS Status Bar (Visible unless phone is powered off, but since power button is Lock/Unlock toggle, screen is always on) */}
            <div className={`h-[44px] px-8 pt-3 pb-1 flex justify-between items-center text-xs font-medium tracking-tight select-none z-50 shrink-0 ${isDark ? 'text-white' : 'text-black'}`}>
              <span className="font-semibold text-[13px]">{currentTimeStr}</span>
              
              {/* Signal, Wifi, Battery Indicators */}
              <div className="flex items-center gap-1.5">
                {/* Network Signal Bar */}
                <div className="flex gap-[1.5px] items-end h-[9.5px]">
                  <div className={`w-[2.5px] h-[3px] rounded-sm ${isDark ? 'bg-white' : 'bg-black'}`}></div>
                  <div className={`w-[2.5px] h-[5px] rounded-sm ${isDark ? 'bg-white' : 'bg-black'}`}></div>
                  <div className={`w-[2.5px] h-[7px] rounded-sm ${isDark ? 'bg-white' : 'bg-black'}`}></div>
                  <div className={`w-[2.5px] h-[9.5px] rounded-sm ${isDark ? 'bg-white' : 'bg-black'}`}></div>
                </div>
                {/* WiFi Indicator */}
                <svg className={`w-3.5 h-3.5 ${isDark ? 'fill-white' : 'fill-black'}`} viewBox="0 0 16 16">
                  <path d="M15.384 6.115a.485.485 0 0 0-.047-.736A12.444 12.444 0 0 0 8 3 12.44 12.44 0 0 0 .663 5.379a.485.485 0 0 0-.048.736.518.518 0 0 0 .668.05A11.448 11.448 0 0 1 8 4c2.507 0 4.827.802 6.716 2.164a.517.517 0 0 0 .668-.049z" />
                  <path d="M13.229 8.271a.482.482 0 0 0-.063-.745A9.455 9.455 0 0 0 8 6c-1.905 0-3.68.56-5.166 1.526a.48.48 0 0 0-.063.745.525.525 0 0 0 .652.065A8.46 8.46 0 0 1 8 7a8.46 8.46 0 0 1 4.577 1.336c.205.132.48.108.652-.065zm-2.183 2.183c.226-.226.185-.605-.1-.75A6.473 6.473 0 0 0 8 9c-1.187 0-2.302.318-3.264.87-.285.165-.326.544-.1.75a.512.512 0 0 0 .708.016 5.482 5.482 0 0 1 5.312 0 .512.512 0 0 0 .708-.016zm-1.573 1.573a.513.513 0 0 0 0 .725l.183.183c.2.2.524.2.725 0a2.493 2.493 0 0 0 0-3.524.513.513 0 0 0-.725 0l-.183.183a.513.513 0 0 0 0 .725 1.488 1.488 0 0 1 0 2.1l-.004-.004z" />
                </svg>
                {/* Battery Bar */}
                <div className="flex items-center gap-[1px]">
                  <div className={`w-[20px] h-[10.5px] rounded-[3px] p-[1.5px] border ${isDark ? 'border-white/50' : 'border-black/40'} relative flex items-center`}>
                    <div
                      className={`h-full rounded-[1px] ${batteryPercent < 20 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                      style={{ width: `${batteryPercent}%` }}
                    ></div>
                  </div>
                  <div className={`w-[1.5px] h-[4px] rounded-r-sm ${isDark ? 'bg-white/50' : 'bg-black/40'}`}></div>
                </div>
              </div>
            </div>

            {/* Dynamic Island Notch Area */}
            <div className="absolute top-[11px] left-1/2 -translate-x-1/2 w-[110px] h-[28px] bg-black rounded-[14px] flex items-center justify-between px-3.5 z-50 shadow-inner group cursor-pointer transition-all duration-300 hover:w-[125px]">
              {/* Selfie Camera Dot */}
              <div className="w-2.5 h-2.5 bg-zinc-900 rounded-full border border-zinc-800/30"></div>
              {/* Interactive Audio indicator mock or spacer */}
              <div className="flex gap-[2px] items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[9px] text-zinc-400 font-mono tracking-tight select-none">AI</span>
              </div>
              {/* Speaker pill slit */}
              <div className="w-1.5 h-1.5 bg-zinc-900 rounded-full"></div>
            </div>

            {/* MAIN APP SCREEN PORTAL */}
            <div className="flex-1 relative flex flex-col items-stretch overflow-hidden">
              {children}
            </div>

            {/* iOS Home Indicator Bar */}
            <div className="h-[20px] flex items-center justify-center pointer-events-none z-50 shrink-0 select-none">
              <div className={`w-[130px] h-[5px] rounded-full ${isDark ? 'bg-white/35' : 'bg-black/25'}`}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
