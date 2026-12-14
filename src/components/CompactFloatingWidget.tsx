import React, { useRef, useState } from 'react';
import {
  AppWindow,
  GripHorizontal,
  Lock,
  Maximize2,
  RectangleHorizontal,
  Square,
  Unlock,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  DailyLogRecord,
  ObligatoryPrayerKey,
  PrayerLogStatus,
  PrayerScheduleSnapshot,
  StreakSummary,
  WidgetSettings,
} from '../types/prayer';
import {
  formatCountdown,
  formatPrayerClock,
  formatShortCountdown,
} from '../utils/prayerEngine';
import { PrayerStatusControl } from './PrayerStatusControl';

interface CompactFloatingWidgetProps {
  settings: WidgetSettings;
  snapshot: PrayerScheduleSnapshot;
  todayRecord: DailyLogRecord;
  streaks: StreakSummary;
  isAudioPlaying: boolean;
  onUpdatePrayerLog: (prayer: ObligatoryPrayerKey, status: PrayerLogStatus) => void;
  onToggleLock: () => void;
  onPositionChange: (pos: { x: number; y: number }) => void;
  onToggleMute: () => void;
  onTestAdhan: () => void;
  onStopAudio: () => void;
  onExitCompact: () => void;
}

export function CompactFloatingWidget({
  settings,
  snapshot,
  todayRecord,
  streaks,
  isAudioPlaying,
  onUpdatePrayerLog,
  onToggleLock,
  onPositionChange,
  onToggleMute,
  onTestAdhan,
  onStopAudio,
  onExitCompact,
}: CompactFloatingWidgetProps) {
  const [slimBarMode, setSlimBarMode] = useState(false);
  const [showSampleAppWindow, setShowSampleAppWindow] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragOriginRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const offset = settings.desktopPosition;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (settings.positionLocked) return;
    if ((e.target as HTMLElement).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragOriginRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragOriginRef.current || settings.positionLocked) return;
    const dx = e.clientX - dragOriginRef.current.startX;
    const dy = e.clientY - dragOriginRef.current.startY;
    onPositionChange({
      x: dragOriginRef.current.origX + dx,
      y: dragOriginRef.current.origY + dy,
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragOriginRef.current = null;
  };

  const surfaceAlpha = Math.min(0.92, Math.max(0.58, settings.glassOpacity / 100));

  return (
    <div className="relative min-h-[calc(100vh-65px)] flex flex-col items-center justify-center px-4 py-10 overflow-hidden">
      {/* Desktop-Layer Behavior Controls & System Tray Bar */}
      <div className="relative z-30 w-full max-w-3xl mb-8 flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-white/10 bg-slate-950/75 backdrop-blur-md text-xs text-slate-300">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-display text-sm font-bold text-amber-300">
            Desktop Layer Only
          </span>
          <span className="text-slate-600" aria-hidden="true">
            ·
          </span>
          <span className="font-mono-tabular text-slate-100">
            Tray: {snapshot.nextPrayerLabel}{' '}
            {formatPrayerClock(snapshot.nextPrayerTime, settings.timeFormat)} (-
            {formatShortCountdown(snapshot.countdownMs)})
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-slate-400">
          <button
            type="button"
            onClick={() => setShowSampleAppWindow((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
              showSampleAppWindow
                ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                : 'bg-white/[0.04] border-white/10 text-slate-200 hover:bg-white/[0.09]'
            }`}
          >
            <AppWindow className="w-3.5 h-3.5" />
            <span>
              {showSampleAppWindow
                ? 'Hide Sample App'
                : 'Test App Window Over Widget'}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onPositionChange({ x: 0, y: 0 })}
            className="text-amber-300 hover:text-amber-200 font-medium whitespace-nowrap"
          >
            Reset Spot
          </button>
        </div>
      </div>

      {/* Desktop-Anchored Widget (z-10: stays strictly behind normal application windows) */}
      <div
        style={{
          transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
          backgroundColor: `rgba(9, 14, 26, ${surfaceAlpha})`,
        }}
        className={`relative z-10 rounded-2xl border backdrop-blur-2xl transition-[width] duration-200 select-none ${
          settings.positionLocked ? 'border-emerald-400/30' : 'border-white/15'
        } ${slimBarMode ? 'w-full max-w-[540px]' : 'w-full max-w-[360px]'}`}
      >
        {/* Drag Handle Bar — disabled & locked when positionLocked is active */}
        <div
          {...(!settings.positionLocked ? { 'data-tauri-drag-region': true } : {})}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`flex items-center justify-between gap-2 px-4 py-2.5 border-b border-white/[0.08] ${
            settings.positionLocked
              ? 'cursor-default'
              : isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
          }`}
        >
          <div className="flex items-center gap-2 text-xs text-slate-300 min-w-0">
            {settings.positionLocked ? (
              <Lock className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
            ) : (
              <GripHorizontal className="w-4 h-4 text-slate-500 shrink-0" />
            )}
            <span className="truncate font-medium text-slate-200">
              {settings.location.name}
            </span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span className="text-slate-400 truncate">{snapshot.hijriDate}</span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setSlimBarMode((prev) => !prev)}
              title={slimBarMode ? 'Switch to Desktop Card' : 'Switch to Slim Bar'}
              aria-label={slimBarMode ? 'Switch to Desktop Card' : 'Switch to Slim Bar'}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.08] transition-colors"
            >
              <RectangleHorizontal className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onToggleLock}
              title={
                settings.positionLocked
                  ? 'Unlock widget position to drag on desktop'
                  : 'Lock widget position on desktop'
              }
              aria-label="Toggle desktop position lock"
              className={`p-1.5 rounded-lg transition-colors ${
                settings.positionLocked
                  ? 'text-emerald-300 bg-emerald-500/15'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.08]'
              }`}
            >
              {settings.positionLocked ? (
                <Lock className="w-3.5 h-3.5" />
              ) : (
                <Unlock className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              title={settings.muted ? 'Unmute' : 'Mute'}
              aria-label="Toggle mute"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.08] transition-colors"
            >
              {settings.muted ? (
                <VolumeX className="w-3.5 h-3.5 text-slate-500" />
              ) : (
                <Volume2 className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={onExitCompact}
              title="Expand to full workspace"
              aria-label="Expand to full workspace"
              className="p-1.5 rounded-lg text-amber-300 hover:text-amber-200 hover:bg-amber-400/10 transition-colors"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Slim Horizontal Bar Layout */}
        {slimBarMode ? (
          <div className="px-4 py-3.5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-baseline gap-2.5">
                <span className="font-display text-2xl font-bold text-white">
                  {snapshot.nextPrayerLabel}
                </span>
                <span className="font-arabic text-lg text-amber-300">
                  {snapshot.nextPrayerArabic}
                </span>
                <span className="text-xs text-slate-400 font-mono-tabular">
                  {formatPrayerClock(snapshot.nextPrayerTime, settings.timeFormat)}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono-tabular text-2xl font-semibold text-amber-200">
                  {formatCountdown(snapshot.countdownMs)}
                </span>
                {isAudioPlaying ? (
                  <button
                    type="button"
                    onClick={onStopAudio}
                    aria-label="Stop Audio"
                    className="p-2 rounded-lg bg-rose-500/20 text-rose-200 border border-rose-400/35"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onTestAdhan}
                    aria-label="Play Adhan"
                    className="p-2 rounded-lg bg-amber-400/15 text-amber-200 border border-amber-400/30 hover:bg-amber-400/25"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            <div className="mt-3 h-1 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300 origin-left"
                style={{
                  transform: `scaleX(${Math.max(0.02, snapshot.windowProgress / 100)})`,
                }}
              />
            </div>
          </div>
        ) : (
          /* Compact Vertical Desktop Widget Layout */
          <div className="p-4">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-[11px] text-slate-400">
                  Next · {snapshot.currentPrayerLabel} active
                </p>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="font-display text-2xl font-bold text-white">
                    {snapshot.nextPrayerLabel}
                  </span>
                  <span className="font-arabic text-xl text-amber-300">
                    {snapshot.nextPrayerArabic}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="font-mono-tabular text-2xl font-semibold text-white">
                  {formatCountdown(snapshot.countdownMs)}
                </p>
                <p className="font-mono-tabular text-[11px] text-amber-200/90">
                  {formatPrayerClock(snapshot.nextPrayerTime, settings.timeFormat)}
                </p>
              </div>
            </div>

            {snapshot.activeIqama && (
              <div className="mt-3 px-3 py-2 rounded-lg bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-between text-xs">
                <span className="text-emerald-200 font-medium">
                  Iqama · {snapshot.activeIqama.label}
                </span>
                <span className="font-mono-tabular text-emerald-100 font-semibold">
                  {formatCountdown(snapshot.activeIqama.remainingMs)}
                </span>
              </div>
            )}

            <div className="mt-3 h-1 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300 origin-left"
                style={{
                  transform: `scaleX(${Math.max(0.02, snapshot.windowProgress / 100)})`,
                }}
              />
            </div>

            {/* Compact Prayer Rows with One-Tap Log */}
            <div className="mt-3.5 divide-y divide-white/[0.06]">
              {snapshot.entries.map((entry) => (
                <div
                  key={entry.key}
                  className={`flex items-center justify-between py-2 ${
                    entry.isCurrent
                      ? 'bg-amber-400/10 -mx-2 px-2 rounded-lg'
                      : entry.isNext
                      ? 'bg-emerald-400/[0.06] -mx-2 px-2 rounded-lg'
                      : ''
                  }`}
                >
                  <div className="flex items-baseline gap-2 min-w-0">
                    <span
                      className={`text-sm font-medium ${
                        entry.isCurrent
                          ? 'text-amber-200'
                          : entry.isNext
                          ? 'text-emerald-200'
                          : 'text-slate-200'
                      }`}
                    >
                      {entry.label}
                    </span>
                    <span className="font-arabic text-sm text-slate-400">
                      {entry.arabicLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono-tabular text-xs text-slate-200">
                      {formatPrayerClock(entry.time, settings.timeFormat)}
                    </span>
                    {entry.isObligatory ? (
                      <PrayerStatusControl
                        prayerLabel={entry.label}
                        status={todayRecord[entry.key as ObligatoryPrayerKey]}
                        compact
                        onChange={(nextStatus) =>
                          onUpdatePrayerLog(
                            entry.key as ObligatoryPrayerKey,
                            nextStatus
                          )
                        }
                      />
                    ) : (
                      <span className="text-[11px] text-slate-500 min-w-[78px] text-center">
                        Sunrise
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Compact Footer */}
            <div className="mt-3 pt-2.5 border-t border-white/[0.08] flex items-center justify-between text-[11px] text-slate-400">
              <span>
                Today{' '}
                <strong className="font-mono-tabular text-slate-200">
                  {streaks.todayCompleted}/5
                </strong>{' '}
                · Streak{' '}
                <strong className="font-mono-tabular text-amber-300">
                  {streaks.currentStreak}d
                </strong>
              </span>
              {isAudioPlaying ? (
                <button
                  type="button"
                  onClick={onStopAudio}
                  className="text-rose-300 hover:text-rose-200 font-medium"
                >
                  Stop Audio
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onTestAdhan}
                  className="text-amber-300 hover:text-amber-200 font-medium"
                >
                  Play Adhan
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Simulated Normal Application Window (z-20: covers the z-10 desktop widget!) */}
      {showSampleAppWindow && (
        <div
          role="dialog"
          aria-label="Simulated normal application window covering desktop widget"
          className="fixed inset-x-4 top-36 mx-auto max-w-lg z-20 rounded-xl border border-slate-700 bg-slate-900 shadow-2xl shadow-black/80 overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-800 border-b border-slate-700">
            <span className="text-xs font-medium text-slate-200">
              Normal App Window (Browser / Editor)
            </span>
            <button
              type="button"
              onClick={() => setShowSampleAppWindow(false)}
              aria-label="Close sample application window"
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-700"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="p-6 space-y-3 text-sm text-slate-300">
            <p className="font-medium text-slate-100">
              Mihrab stays strictly behind this window on the Desktop Layer.
            </p>
            <p className="text-xs text-slate-400 leading-relaxed">
              On Windows (WorkerW desktop host), macOS (CGDesktopWindowLevel + Stationary), and Linux (GTK WindowTypeHint::Desktop), Mihrab never floats over your active apps and remains visible only when you view your desktop.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
