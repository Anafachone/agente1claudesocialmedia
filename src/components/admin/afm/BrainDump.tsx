'use client';

import { useState, useEffect } from 'react';

const STORAGE_KEY = 'afm-brain-dump';

export default function BrainDump() {
  const [text, setText] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setText(saved);
  }, []);

  function handleChange(val: string) {
    setText(val);
    localStorage.setItem(STORAGE_KEY, val);
  }

  function handleClear() {
    setText('');
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <div className="card flex flex-col" style={{ minHeight: '380px' }}>
      <div className="flex items-start justify-between mb-3">
        <div>
          <h2 className="font-semibold text-navy text-base">🧠 Brain Dump</h2>
          <p className="text-nude text-xs mt-0.5">Joga aqui o que tá na cabeça. Sem julgamento.</p>
        </div>
        {text && (
          <button
            onClick={handleClear}
            className="text-xs text-nude hover:text-offblack transition-colors mt-0.5"
          >
            Limpar
          </button>
        )}
      </div>
      <textarea
        value={text}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Pensamentos, ideias, preocupações, tarefas soltas... tudo aqui. ✍️"
        className="flex-1 w-full resize-none text-sm text-offblack placeholder-nude/50 bg-cream rounded-lg p-4 border border-nude/20 focus:outline-none focus:ring-2 focus:ring-gold/30 leading-relaxed"
        rows={12}
      />
      <p className="text-nude/50 text-xs mt-2">Salvo automaticamente no navegador · Não aparece pra ninguém</p>
    </div>
  );
}
