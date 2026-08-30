'use client';

import { useAppStore } from '@/store/useAppStore';

export default function ModeToggle() {
  const { mode, setMode } = useAppStore();

  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-slate-500 hidden sm:block">Mode:</span>
      <div className="relative flex items-center glass rounded-full p-0.5 border border-white/10">
        {/* Active indicator pill */}
        <div
          className="absolute h-[calc(100%-4px)] rounded-full transition-all duration-300 ease-in-out"
          style={{
            width: '50%',
            left: mode === 'kids' ? '2px' : '50%',
            background: mode === 'kids'
              ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)'
              : 'linear-gradient(135deg, #0ea5e9, #10b981)',
          }}
        />

        <button
          onClick={() => setMode('kids')}
          className={`relative z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors duration-300 ${
            mode === 'kids' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>🌍</span>
          <span>Explorer</span>
        </button>

        <button
          onClick={() => setMode('data')}
          className={`relative z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors duration-300 ${
            mode === 'data' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <span>📊</span>
          <span>Data</span>
        </button>
      </div>
    </div>
  );
}
