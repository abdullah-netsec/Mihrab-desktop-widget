import { Check, Circle, Clock3, X } from 'lucide-react';
import { PrayerLogStatus } from '../types/prayer';
import { cyclePrayerStatus, getStatusDisplay } from '../utils/storage';

interface PrayerStatusControlProps {
  prayerLabel: string;
  status: PrayerLogStatus;
  compact?: boolean;
  onChange: (nextStatus: PrayerLogStatus) => void;
}

const QUICK_OPTIONS: Array<{
  value: PrayerLogStatus;
  label: string;
  icon: typeof Check;
  activeClass: string;
}> = [
  {
    value: 'on_time',
    label: 'On Time',
    icon: Check,
    activeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40',
  },
  {
    value: 'late',
    label: 'Late',
    icon: Clock3,
    activeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/40',
  },
  {
    value: 'missed',
    label: 'Missed',
    icon: X,
    activeClass: 'bg-rose-500/20 text-rose-200 border-rose-400/40',
  },
];

export function PrayerStatusControl({
  prayerLabel,
  status,
  compact = false,
  onChange,
}: PrayerStatusControlProps) {
  const display = getStatusDisplay(status);

  if (compact) {
    const Icon =
      status === 'on_time'
        ? Check
        : status === 'late'
        ? Clock3
        : status === 'missed'
        ? X
        : Circle;

    return (
      <button
        type="button"
        onClick={() => onChange(cyclePrayerStatus(status))}
        aria-label={`Log ${prayerLabel} prayer status (currently ${display.shortLabel})`}
        title={`Click to cycle: On Time, Late, Missed (${display.shortLabel})`}
        className={`inline-flex items-center justify-center gap-1.5 min-h-[36px] min-w-[78px] px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 ${display.surfaceClass} ${display.borderClass} ${display.textClass}`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>{display.label}</span>
      </button>
    );
  }

  return (
    <div
      className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-950/60 border border-white/10"
      role="group"
      aria-label={`${prayerLabel} prayer log status`}
    >
      {QUICK_OPTIONS.map((opt) => {
        const Icon = opt.icon;
        const isSelected = status === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(isSelected ? 'unlogged' : opt.value)}
            aria-pressed={isSelected}
            className={`inline-flex items-center justify-center gap-1 min-h-[32px] px-2.5 py-1 rounded-md border text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 ${
              isSelected
                ? opt.activeClass
                : 'border-transparent text-slate-400 hover:text-slate-100 hover:bg-white/[0.06]'
            }`}
          >
            <Icon className="w-3.5 h-3.5 shrink-0" />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
