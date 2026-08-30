'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';

const FACTS = [
  'Air pollution causes 7 million premature deaths every year.',
  '99% of the world\'s population breathes air exceeding WHO limits.',
  'PM2.5 particles are 30× thinner than a human hair.',
  'Children breathe 50% more air per body weight than adults.',
  'Ozone pollution reduces crop yields by up to 15% globally.',
  'Air pollution crosses borders — it has no nationality.',
  'Indoor air can be 5× more polluted than outdoor air.',
  'The economic cost of air pollution exceeds $5 trillion annually.',
];

export default function LoadingScreen() {
  const [progress, setProgress] = useState(0);
  const [factIndex, setFactIndex] = useState(0);
  const [particlePositions] = useState(() =>
    Array.from({ length: 60 }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      delay: Math.random() * 2,
      duration: Math.random() * 3 + 2,
    }))
  );

  useEffect(() => {
    const progressTimer = setInterval(() => {
      setProgress((p) => Math.min(p + Math.random() * 8, 100));
    }, 200);

    const factTimer = setInterval(() => {
      setFactIndex((i) => (i + 1) % FACTS.length);
    }, 3000);

    return () => {
      clearInterval(progressTimer);
      clearInterval(factTimer);
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-space flex flex-col items-center justify-center overflow-hidden">
      {/* Floating particles background */}
      {particlePositions.map((p, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: `rgba(${Math.random() > 0.7 ? '255,100,100' : '100,180,255'}, 0.6)`,
          }}
          animate={{
            y: [-20, 20, -20],
            opacity: [0.2, 0.8, 0.2],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Globe assembling animation */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        className="relative mb-8"
      >
        {/* Outer glow ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-full"
          style={{
            background: 'conic-gradient(from 0deg, transparent, rgba(59,130,246,0.4), rgba(239,68,68,0.3), transparent)',
            margin: '-12px',
          }}
        />

        {/* Globe circle */}
        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-900 via-blue-700 to-green-800 relative overflow-hidden shadow-2xl">
          {/* Continent-like shapes */}
          <div className="absolute top-6 left-4 w-8 h-10 rounded-full bg-green-700 opacity-70 transform rotate-12" />
          <div className="absolute top-8 left-14 w-12 h-8 rounded-full bg-green-600 opacity-60 transform -rotate-6" />
          <div className="absolute top-14 left-8 w-6 h-8 rounded-full bg-green-700 opacity-70" />
          <div className="absolute top-16 left-20 w-7 h-9 rounded-full bg-green-600 opacity-60 transform rotate-8" />

          {/* Haze overlay */}
          <motion.div
            animate={{ opacity: [0.1, 0.4, 0.1] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="absolute inset-0 rounded-full"
            style={{ background: 'radial-gradient(circle, rgba(255,100,0,0.2) 0%, transparent 70%)' }}
          />
        </div>
      </motion.div>

      {/* Brand */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="text-center mb-6"
      >
        <h1 className="text-4xl font-bold text-white mb-1 tracking-tight">
          Air<span className="text-blue-400">Veil</span>
        </h1>
        <p className="text-slate-400 text-sm">See the Invisible</p>
      </motion.div>

      {/* Progress bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="w-64 mb-4"
      >
        <div className="h-1 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            style={{
              width: `${progress}%`,
              background: 'linear-gradient(90deg, #3b82f6, #ef4444)',
            }}
            transition={{ duration: 0.3 }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-xs text-slate-500">Loading real-time data</span>
          <span className="text-xs text-slate-500">{Math.round(progress)}%</span>
        </div>
      </motion.div>

      {/* Rotating fact */}
      <div className="w-72 h-12 flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={factIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5 }}
            className="text-xs text-center text-slate-400 leading-relaxed"
          >
            💨 {FACTS[factIndex]}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}
