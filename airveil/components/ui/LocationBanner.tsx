'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '@/store/useAppStore';
import { getAQIColor, getAQICategory } from '@/lib/constants';

const EMOJI_MAP: Record<string, string> = {
  'Good': '😊',
  'Moderate': '😐',
  'Unhealthy for Sensitive Groups': '😟',
  'Unhealthy': '😷',
  'Very Unhealthy': '🚨',
  'Hazardous': '☠️',
};

export default function LocationBanner() {
  const { userCity, userAQI, isLoading } = useAppStore();

  if (isLoading || !userCity) return null;

  const aqi = userAQI ?? 0;
  const color = getAQIColor(aqi);
  const category = getAQICategory(aqi);
  const emoji = EMOJI_MAP[category] ?? '🌍';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1, duration: 0.6 }}
        className="absolute top-20 left-1/2 -translate-x-1/2 z-20"
      >
        <div
          className="glass rounded-full px-5 py-2 flex items-center gap-3 border"
          style={{ borderColor: `${color}44` }}
        >
          <span className="text-lg">{emoji}</span>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-300">
              <span className="font-semibold text-white">{userCity}</span>
            </span>
            <div className="w-px h-4 bg-white/20" />
            <span className="text-sm font-bold" style={{ color }}>
              AQI {aqi}
            </span>
            <span className="text-xs text-slate-500">{category}</span>
          </div>

          {/* Breathing dot */}
          <div
            className="w-2 h-2 rounded-full breathe"
            style={{ background: color, boxShadow: `0 0 6px ${color}` }}
          />
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
