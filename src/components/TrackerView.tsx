import { useState } from 'react';
import { Check, Circle, Clock3, Download, RotateCcw, X } from 'lucide-react';
import {
  ObligatoryPrayerKey,
  PrayerLogHistory,
  PrayerLogStatus,
  StreakSummary,
} from '../types/prayer';
import { OBLIGATORY_PRAYERS, PRAYER_METADATA } from '../utils/prayerEngine';
import { cyclePrayerStatus, getStatusDisplay } from '../utils/storage';

interface TrackerViewProps {
  streaks: StreakSummary;
  history: PrayerLogHistory;
  glassOpacity: number;
  onUpdateCell: (
    dateKey: string,
    prayer: ObligatoryPrayerKey,
    status: PrayerLogStatus
  ) => void;
  onResetLogs: () => void;
}

export function TrackerView({
  streaks,
  history,
  glassOpacity,
  onUpdateCell,
  onResetLogs,
}: TrackerViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const surfaceAlpha = Math.min(0.92, Math.max(0.55, glassOpacity / 100));

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(history, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mihrab-prayer-log-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 space-y-6">
      {/* Top 4-column KPI strip (flat single elevation, tabular figures) */}
      <div
        className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08] rounded-2xl border border-white/[0.11] backdrop-blur-xl overflow-hidden"
        style={{ backgroundColor: `rgba(11, 17, 32, ${surfaceAlpha})` }}
      >
        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-400">Current Streak</p>
          <p className="mt-2 font-mono-tabular text-3xl font-semibold text-amber-300">
            {streaks.currentStreak}
            <span className="text-sm font-normal text-slate-400 ml-1.5">
              {streaks.currentStreak === 1 ? 'day' : 'days'}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-400">Consecutive 5/5 days</p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-400">Longest Streak</p>
          <p className="mt-2 font-mono-tabular text-3xl font-semibold text-slate-100">
            {streaks.longestStreak}
            <span className="text-sm font-normal text-slate-400 ml-1.5">
              {streaks.longestStreak === 1 ? 'day' : 'days'}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-400">Saved locally on device</p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-400">Today’s Prayers</p>
          <p className="mt-2 font-mono-tabular text-3xl font-semibold text-emerald-300">
            {streaks.todayCompleted}
            <span className="text-lg font-normal text-slate-500">/5</span>
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {streaks.todayOnTime} logged on time
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-400">7-Day Adherence</p>
          <p className="mt-2 font-mono-tabular text-3xl font-semibold text-slate-100">
            {streaks.weeklyRate}%
          </p>
          <p className="mt-1 font-mono-tabular text-xs text-slate-400">
            {streaks.weeklyLogged} of {streaks.weeklyPossible} prayers
          </p>
        </div>
      </div>

      {/* Interactive 7-Day Prayer Matrix */}
      <section
        aria-label="Weekly prayer log grid"
        className="rounded-2xl border border-white/[0.11] backdrop-blur-xl p-6 sm:p-7"
        style={{ backgroundColor: `rgba(11, 17, 32, ${surfaceAlpha})` }}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-white/[0.08]">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-50">
              7-Day Prayer Log
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Select any cell to cycle between On Time, Late, Missed, and Unlogged.
            </p>
          </div>

          {/* Unboxed legend */}
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <Check className="w-3.5 h-3.5" />
              <span>On Time</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-300">
              <Clock3 className="w-3.5 h-3.5" />
              <span>Late</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-rose-300">
              <X className="w-3.5 h-3.5" />
              <span>Missed</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-400">
              <Circle className="w-3.5 h-3.5" />
              <span>Unlogged</span>
            </span>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08]">
                <th className="py-3 pr-4 text-left text-xs font-medium text-slate-400 w-36">
                  Prayer
                </th>
                {streaks.last7Days.map((day, idx) => {
                  const isToday = idx === streaks.last7Days.length - 1;
                  return (
                    <th
                      key={day.dateKey}
                      className="py-3 px-2 text-center text-xs font-medium"
                    >
                      <div
                        className={
                          isToday ? 'text-amber-300 font-semibold' : 'text-slate-300'
                        }
                      >
                        {isToday ? 'Today' : day.dayShort}
                      </div>
                      <div className="font-mono-tabular text-[11px] text-slate-500 mt-0.5">
                        {day.dayNum}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {OBLIGATORY_PRAYERS.map((prayerKey) => {
                const meta = PRAYER_METADATA[prayerKey];
                return (
                  <tr key={prayerKey}>
                    <td className="py-3.5 pr-4">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-medium text-slate-100">
                          {meta.label}
                        </span>
                        <span className="font-arabic text-base text-slate-400">
                          {meta.arabic}
                        </span>
                      </div>
                    </td>
                    {streaks.last7Days.map((day) => {
                      const status = day.record[prayerKey];
                      const disp = getStatusDisplay(status);
                      const Icon =
                        status === 'on_time'
                          ? Check
                          : status === 'late'
                          ? Clock3
                          : status === 'missed'
                          ? X
                          : Circle;

                      return (
                        <td key={`${day.dateKey}-${prayerKey}`} className="py-2.5 px-1.5 text-center">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateCell(
                                day.dateKey,
                                prayerKey,
                                cyclePrayerStatus(status)
                              )
                            }
                            aria-label={`${meta.label} on ${day.dateKey}: ${disp.shortLabel}. Click to change.`}
                            className={`w-full min-h-[42px] px-2 py-1.5 rounded-xl border inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 ${disp.surfaceClass} ${disp.borderClass} ${disp.textClass}`}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span className="hidden xl:inline">{disp.label}</span>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}

              {/* Daily totals row */}
              <tr className="border-t border-white/[0.1]">
                <td className="pt-4 pr-4 text-xs font-medium text-slate-400">
                  Daily Total
                </td>
                {streaks.last7Days.map((day) => (
                  <td
                    key={`total-${day.dateKey}`}
                    className="pt-4 px-2 text-center font-mono-tabular text-xs"
                  >
                    <span
                      className={
                        day.completedCount === 5
                          ? 'text-emerald-300 font-semibold'
                          : 'text-slate-300'
                      }
                    >
                      {day.completedCount}/5
                    </span>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Local Storage Actions */}
        <div className="mt-6 pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-400">
            Stored locally in browser storage (SQLite-compatible schema for Tauri desktop builds).
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl border border-white/10 bg-white/[0.05] text-xs font-medium text-slate-200 hover:bg-white/[0.1] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Log JSON</span>
            </button>

            {confirmClear ? (
              <div className="inline-flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetLogs();
                    setConfirmClear(false);
                  }}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-rose-400/40 bg-rose-500/20 text-xs font-medium text-rose-100 hover:bg-rose-500/30 transition-colors whitespace-nowrap"
                >
                  Confirm Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[40px] px-3 py-2 rounded-xl border border-white/10 text-xs text-slate-300 hover:text-white transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl border border-white/10 bg-white/[0.04] text-xs font-medium text-slate-300 hover:text-rose-200 hover:border-rose-400/30 transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear History</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
