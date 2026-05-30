'use client';

import { useState, useEffect } from 'react';

const STORAGE_KEY = 'afm-priorities';

type Category = 'Urgente' | 'Semana' | 'Livre';

interface Task {
  id: string;
  text: string;
  category: Category;
  done: boolean;
}

const CATEGORY_STYLES: Record<Category, string> = {
  Urgente: 'bg-red-50 text-red-600 border border-red-200',
  Semana: 'bg-blue-50 text-blue-600 border border-blue-200',
  Livre: 'bg-cream text-nude border border-nude/30',
};

export default function PriorityList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState('');
  const [category, setCategory] = useState<Category>('Semana');
  const [warn, setWarn] = useState(false);

  useEffect(() => {
    const today = new Date().toDateString();
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const { date, tasks: savedTasks } = JSON.parse(saved);
        if (date === today) setTasks(savedTasks);
        else localStorage.removeItem(STORAGE_KEY);
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
  }, []);

  function save(updated: Task[]) {
    setTasks(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      date: new Date().toDateString(),
      tasks: updated,
    }));
  }

  function addTask() {
    if (!input.trim()) return;
    if (tasks.length >= 3) {
      setWarn(true);
      setTimeout(() => setWarn(false), 3000);
      return;
    }
    const task: Task = {
      id: Date.now().toString(),
      text: input.trim(),
      category,
      done: false,
    };
    save([...tasks, task]);
    setInput('');
  }

  function toggleTask(id: string) {
    save(tasks.map((t) => t.id === id ? { ...t, done: !t.done } : t));
  }

  function removeTask(id: string) {
    save(tasks.filter((t) => t.id !== id));
  }

  const doneTasks = tasks.filter((t) => t.done).length;
  const allDone = tasks.length > 0 && doneTasks === tasks.length;

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="font-semibold text-navy text-base">🎯 Foco do Dia</h2>
          <p className="text-nude text-xs mt-0.5">Máximo 3 prioridades. Nada mais.</p>
        </div>
        <div className="text-sm font-medium text-nude">
          {tasks.length > 0 && `${doneTasks}/${tasks.length}`}
          {allDone && ' ✨'}
        </div>
      </div>

      <div className="flex flex-col gap-2 mb-4 min-h-[72px]">
        {tasks.length === 0 && (
          <p className="text-nude/60 text-sm text-center py-4">Adicione até 3 prioridades do dia.</p>
        )}
        {tasks.map((task) => (
          <div
            key={task.id}
            className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
              task.done ? 'bg-emerald-50 border-emerald-200 opacity-75' : 'bg-cream border-nude/20'
            }`}
          >
            <button
              onClick={() => toggleTask(task.id)}
              className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                task.done
                  ? 'bg-emerald-500 border-emerald-500 text-white'
                  : 'border-nude hover:border-gold'
              }`}
            >
              {task.done && <span className="text-xs leading-none">✓</span>}
            </button>
            <span className={`flex-1 text-sm ${task.done ? 'line-through text-nude' : 'text-offblack'}`}>
              {task.text}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CATEGORY_STYLES[task.category]}`}>
              {task.category}
            </span>
            <button
              onClick={() => removeTask(task.id)}
              className="text-nude/40 hover:text-nude text-xs ml-1 leading-none"
              aria-label="Remover"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {tasks.length < 3 ? (
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTask()}
            placeholder="Nova prioridade..."
            className="flex-1 input text-sm py-2"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="input text-xs py-2"
          >
            <option value="Urgente">🔴 Urgente</option>
            <option value="Semana">🔵 Semana</option>
            <option value="Livre">⚪ Livre</option>
          </select>
          <button onClick={addTask} className="btn-primary py-2 px-4 text-sm">+</button>
        </div>
      ) : (
        <div className={`text-sm text-center py-3 rounded-lg transition-all ${
          warn
            ? 'bg-amber-50 text-amber-700 border border-amber-200'
            : allDone
            ? 'bg-emerald-50 text-emerald-700'
            : 'bg-cream text-nude'
        }`}>
          {warn
            ? '🧠 3 é o limite de hoje. Foque no que importa.'
            : allDone
            ? '🎉 Tudo concluído! Orgulho total.'
            : '✅ 3 prioridades definidas. Vai lá!'}
        </div>
      )}
    </div>
  );
}
