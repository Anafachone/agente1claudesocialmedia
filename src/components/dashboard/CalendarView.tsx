'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Post, PILLAR_COLORS, STATUS_LABELS } from '@/types';

interface Props {
  posts: Post[];
  clientSlug: string;
  accentColor?: string;
}

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

export default function CalendarView({ posts, clientSlug, accentColor = '#B89B5E' }: Props) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Posts indexed by day
  const postsByDay: Record<number, Post[]> = {};
  posts.forEach((post) => {
    const d = new Date(post.publish_date + 'T12:00:00');
    if (d.getFullYear() === year && d.getMonth() === month) {
      const day = d.getDate();
      if (!postsByDay[day]) postsByDay[day] = [];
      postsByDay[day].push(post);
    }
  });

  function prevMonth() {
    if (month === 0) { setMonth(11); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  }
  function nextMonth() {
    if (month === 11) { setMonth(0); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  }

  const cells = Array.from({ length: firstDay + daysInMonth }, (_, i) => i < firstDay ? null : i - firstDay + 1);
  // Round up to full weeks
  while (cells.length % 7 !== 0) cells.push(null);

  const pendingCount = posts.filter(p => {
    const d = new Date(p.publish_date + 'T12:00:00');
    return d.getFullYear() === year && d.getMonth() === month && p.current_status === 'Pendente';
  }).length;

  return (
    <div>
      {/* Month nav */}
      <div className="flex items-center justify-between mb-6">
        <button onClick={prevMonth} className="w-10 h-10 rounded-full border border-nude/40 flex items-center justify-center text-nude hover:border-gold hover:text-gold transition-all">
          ‹
        </button>
        <div className="text-center">
          <h2 className="font-serif text-navy text-2xl font-bold">{MONTHS[month]}</h2>
          <p className="text-nude text-sm">{year}</p>
        </div>
        <button onClick={nextMonth} className="w-10 h-10 rounded-full border border-nude/40 flex items-center justify-center text-nude hover:border-gold hover:text-gold transition-all">
          ›
        </button>
      </div>

      {pendingCount > 0 && (
        <div
          className="rounded-lg px-4 py-3 mb-6 text-sm font-medium"
          style={{ backgroundColor: accentColor + '15', color: accentColor, borderLeft: `3px solid ${accentColor}` }}
        >
          📋 {pendingCount} post{pendingCount > 1 ? 's' : ''} aguardando sua aprovação este mês
        </div>
      )}

      {/* Weekday headers */}
      <div className="grid grid-cols-7 mb-2">
        {WEEKDAYS.map(d => (
          <div key={d} className="text-center text-xs font-semibold text-nude py-2">{d}</div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, i) => {
          const isToday = day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
          const dayPosts = day ? (postsByDay[day] || []) : [];

          return (
            <div
              key={i}
              className={`min-h-[90px] rounded-lg p-1.5 transition-colors ${
                day ? 'bg-white border border-cream hover:border-nude/40' : 'bg-transparent'
              } ${isToday ? 'border-gold/40 ring-1 ring-gold/20' : ''}`}
            >
              {day && (
                <>
                  <div className={`text-xs font-medium mb-1 w-6 h-6 flex items-center justify-center rounded-full ${
                    isToday
                      ? 'text-white'
                      : 'text-nude'
                  }`} style={isToday ? { backgroundColor: accentColor } : {}}>
                    {day}
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {dayPosts.map((post) => {
                      const statusInfo = STATUS_LABELS[post.current_status] || STATUS_LABELS['Pendente'];
                      return (
                        <Link
                          key={post.id}
                          href={`/dashboard/${clientSlug}/post/${post.id}`}
                          className="block rounded px-1.5 py-1 text-xs hover:opacity-80 transition-opacity"
                          style={{
                            backgroundColor: accentColor + '18',
                            borderLeft: `2px solid ${accentColor}`,
                          }}
                          title={post.title}
                        >
                          <div className="flex items-center gap-1">
                            <span>{statusInfo.emoji}</span>
                            <span className="truncate font-medium text-navy" style={{ fontSize: '10px' }}>
                              {post.title}
                            </span>
                          </div>
                          <div className="text-nude mt-0.5" style={{ fontSize: '9px' }}>
                            {post.format} · {post.platform}
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-nude/20">
        {Object.entries(STATUS_LABELS).map(([key, val]) => (
          <div key={key} className="flex items-center gap-1.5 text-xs text-nude">
            <span>{val.emoji}</span>
            <span>{val.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
