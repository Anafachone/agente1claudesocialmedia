'use client';

import { useState } from 'react';

interface Checkin {
  energy_level: number | null;
  mood_level: number | null;
}

interface Props {
  initialCheckin: Checkin | null;
}

const ENERGY = ['🪫', '🔋', '⚡', '🌟', '🚀'];
const MOOD = ['🌧️', '☁️', '🌤️', '☀️', '🌈'];

function getAdaptiveMessage(energy: number, mood: number): string {
  if (energy <= 2) return 'Dia de tarefa leve. Foque em 1 coisa e descanse — você merece.';
  if (mood <= 2) return 'Humor instável hoje. Joga no brain dump primeiro, decisões depois.';
  if (energy >= 4 && mood >= 4) return 'Energia boa! Lembra: só 3 prioridades. Não exagera. 😉';
  return 'Energia estável. Escolhe 3 prioridades e vai com calma.';
}

export default function CheckinCard({ initialCheckin }: Props) {
  const [energy, setEnergy] = useState<number | null>(initialCheckin?.energy_level ?? null);
  const [mood, setMood] = useState<number | null>(initialCheckin?.mood_level ?? null);
  const [saved, setSaved] = useState(!!initialCheckin?.energy_level && !!initialCheckin?.mood_level);
  const [saving, setSaving] = useState(false);

  async function handleSave(newEnergy: number, newMood: number) {
    setSaving(true);
    try {
      await fetch('/api/afm/checkin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ energy_level: newEnergy, mood_level: newMood }),
      });
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  function selectEnergy(val: number) {
    setEnergy(val);
    setSaved(false);
    if (mood) handleSave(val, mood);
  }

  function selectMood(val: number) {
    setMood(val);
    setSaved(false);
    if (energy) handleSave(energy, val);
  }

  const showMessage = energy !== null && mood !== null;

  return (
    <div className="card border-l-4 border-gold">
      <div className="flex flex-col sm:flex-row sm:items-center gap-6">
        <div className="flex-1">
          <p className="text-sm font-medium text-offblack mb-3">Como está sua energia hoje?</p>
          <div className="flex gap-2">
            {ENERGY.map((emoji, i) => (
              <button
                key={i}
                onClick={() => selectEnergy(i + 1)}
                className={`text-2xl p-2 rounded-lg transition-all ${
                  energy === i + 1
                    ? 'bg-gold/20 ring-2 ring-gold scale-110'
                    : 'hover:bg-cream'
                }`}
                title={`Energia ${i + 1}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1">
          <p className="text-sm font-medium text-offblack mb-3">E seu humor?</p>
          <div className="flex gap-2">
            {MOOD.map((emoji, i) => (
              <button
                key={i}
                onClick={() => selectMood(i + 1)}
                className={`text-2xl p-2 rounded-lg transition-all ${
                  mood === i + 1
                    ? 'bg-gold/20 ring-2 ring-gold scale-110'
                    : 'hover:bg-cream'
                }`}
                title={`Humor ${i + 1}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      </div>

      {showMessage && (
        <div className={`mt-4 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
          saving ? 'bg-cream text-nude' :
          saved ? 'bg-emerald-50 text-emerald-700' : 'bg-cream text-nude'
        }`}>
          {saving ? 'Salvando...' : saved
            ? `✅ Check-in salvo! ${getAdaptiveMessage(energy!, mood!)}`
            : getAdaptiveMessage(energy!, mood!)}
        </div>
      )}
    </div>
  );
}
