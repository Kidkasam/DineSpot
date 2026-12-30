import React, { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import {
  HOURS_NOT_LISTED,
  buildWeeklySchedule,
  getAddisNow,
  openStatusLabel,
} from '../../../shared/utils/formatHours';

export function OpenStatusBadge({ isOpen, className = '' }) {
  const styles =
    isOpen === true
      ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/20'
      : isOpen === false
        ? 'bg-red-50 text-red-700 ring-red-600/20'
        : 'bg-stone-100 text-stone-600 ring-stone-500/20';
  const dot = isOpen === true ? 'bg-emerald-500' : isOpen === false ? 'bg-red-500' : 'bg-stone-400';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${styles} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {openStatusLabel(isOpen)}
    </span>
  );
}

/**
 * Seven-day schedule in Addis Ababa time, today highlighted, with a live badge.
 */
export default function WeeklySchedule({ hours = [], isOpen = null }) {
  const [today, setToday] = useState(() => getAddisNow().dayOfWeek);

  useEffect(() => {
    const timer = setInterval(() => setToday(getAddisNow().dayOfWeek), 60000);
    return () => clearInterval(timer);
  }, []);

  const schedule = buildWeeklySchedule(hours);
  const hasHours = hours.length > 0;

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-5" aria-labelledby="hours-heading">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="hours-heading" className="flex items-center gap-2 text-base font-semibold text-stone-900">
          <Clock className="h-4 w-4 text-brand-600" />
          Opening hours
        </h2>
        <OpenStatusBadge isOpen={isOpen} />
      </div>

      {hasHours ? (
        <ul className="mt-4 divide-y divide-stone-100">
          {schedule.map(({ dayOfWeek, dayName, label }) => {
            const isToday = dayOfWeek === today;
            return (
              <li
                key={dayOfWeek}
                className={`flex items-center justify-between gap-3 px-2 py-2 text-sm ${
                  isToday ? 'rounded-lg bg-brand-50 font-semibold text-stone-900' : 'text-stone-700'
                }`}
                aria-current={isToday ? 'date' : undefined}
              >
                <span className="flex items-center gap-2">
                  {dayName}
                  {isToday && (
                    <span className="rounded bg-brand-500 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                      Today
                    </span>
                  )}
                </span>
                <span className={`text-right ${label === 'Closed' ? 'text-red-600' : ''}`}>{label}</span>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-4 rounded-lg bg-stone-50 px-3 py-4 text-center text-sm text-stone-600">
          {HOURS_NOT_LISTED}. The venue has not shared its opening times yet.
        </p>
      )}

      <p className="mt-3 text-xs text-stone-500">Times are local Addis Ababa time (UTC+3).</p>
    </section>
  );
}
