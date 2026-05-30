'use client';

import { useState, useEffect, useRef } from 'react';

const WORK_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export default function PomodoroTimer() {
  const [mode, setMode] = useState<'work' | 'break'>('work');
  const [timeLeft, setTimeLeft] = useState(WORK_SECONDS);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const total = mode === 'work' ? WORK_SECONDS : BREAK_SECONDS;
  const progress = timeLeft / total;
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          setRunning(false);
          setDone(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  function reset() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRunning(false);
    setDone(false);
    setTimeLeft(mode === 'work' ? WORK_SECONDS : BREAK_SECONDS);
  }

  function switchMode(newMode: 'work' | 'break') {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setMode(newMode);
    setRunning(false);
    setDone(false);
    setTimeLeft(newMode === 'work' ? WORK_SECONDS : BREAK_SECONDS);
  }

  const strokeColor = mode === 'work' ? '#253142' : '#B89B5E';

  return (
    <div className="card">
      <h2 className="font-semibold text-navy text-base mb-4">⏱️ Pomodoro</h2>

      <div className="flex gap-2 mb-5">
        <button
          onClick={() => switchMode('work')}
          className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-all ${
            mode === 'work' ? 'bg-navy text-cream' : 'bg-cream text-nude hover:text-offblack'
          }`}
        >
          Foco 25min
        </button>
        <button
          onClick={() => switchMode('break')}
          className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-all ${
            mode === 'break' ? 'bg-gold text-white' : 'bg-cream text-nude hover:text-offblack'
          }`}
        >
          Pausa 5min
        </button>
      </div>

      <div className="flex flex-col items-center gap-4">
        <div className="relative w-[100px] h-[100px]">
          <svg width="100" height="100" className="-rotate-90">
            <circle cx="50" cy="50" r={radius} fill="none" stroke="#F6F1EC" strokeWidth="7" />
            <circle
              cx="50" cy="50" r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-all duration-1000"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-lg font-bold font-mono" style={{ color: strokeColor }}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>

        {done && (
          <p className="text-sm font-medium text-center text-emerald-600">
            {mode === 'work' ? '🎉 Sessão concluída! Hora da pausa.' : '✅ Pausa pronta. Bora trabalhar!'}
          </p>
        )}

        <div className="flex gap-3">
          <button
            onClick={() => setRunning((r) => !r)}
            disabled={done}
            className={`btn-primary py-2 px-6 text-sm ${done ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {running ? '⏸️ Pausar' : '▶️ Iniciar'}
          </button>
          <button onClick={reset} className="btn-secondary py-2 px-4 text-sm">🔄</button>
        </div>
      </div>
    </div>
  );
}
