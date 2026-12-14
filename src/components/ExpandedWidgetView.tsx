import {
  ArrowRight,
  BellRing,
  Compass,
  LocateFixed,
  Lock,
  Square,
  Unlock,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { BACKDROP_OPTIONS, CALCULATION_METHODS } from '../data/cities';
import {
  BackdropId,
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

interface ExpandedWidgetViewProps {
  settings: WidgetSettings;
  snapshot: PrayerScheduleSnapshot;
  todayRecord: DailyLogRecord;
  streaks: StreakSummary;
  isAudioPlaying: boolean;
  isDetectingLocation: boolean;
  onUpdatePrayerLog: (prayer: ObligatoryPrayerKey, status: PrayerLogStatus) => void;
  onSelectBackdrop: (id: BackdropId) => void;
  onToggleLock: () => void;
  onToggleMute: () => void;
  onTestAdhan: () => void;
  onStopAudio: () => void;
  onTestIqama: () => void;
  onDetectLocation: () => void;
  onOpenTracker: () => void;
}

export function ExpandedWidgetView({
  settings,
  snapshot,
  todayRecord,
  streaks,
  isAudioPlaying,
  isDetectingLocation,
  onUpdatePrayerLog,
  onSelectBackdrop,
  onToggleLock,
  onToggleMute,
  onTestAdhan,
  onStopAudio,
  onTestIqama,
  onDetectLocation,
  onOpenTracker,
}: ExpandedWidgetViewProps) {
  const methodMeta = CALCULATION_METHODS.find(
    (m) => m.id === settings.calculationMethod
  );
  const surfaceAlpha = Math.min(0.92, Math.max(0.5, settings.glassOpacity / 100));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      {/* Main 2-column architectural sanctuary grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* LEFT COLUMN: Dominant Focal Anchor (Live Countdown, Active Window, Controls & Backdrops) */}
        <section
          aria-label="Next prayer countdown and desktop widget controls"
          className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-white/[0.11] backdrop-blur-xl p-6 sm:p-7"
          style={{
            backgroundColor: `rgba(11, 17, 32, ${surfaceAlpha})`,
          }}
        >
          <div>
            {/* Quiet unboxed location & Hijri metadata */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm font-medium text-slate-100">
                  <span className="truncate">
                    {settings.location.name}, {settings.location.country}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                  <span>{snapshot.hijriDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{snapshot.gregorianDate}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={onDetectLocation}
                disabled={isDetectingLocation}
                title="Auto-detect current location"
                aria-label="Auto-detect current location"
                className="inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 hover:text-amber-300 hover:border-amber-400/35 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 disabled:opacity-50"
              >
                <LocateFixed
                  className={`w-4 h-4 ${isDetectingLocation ? 'animate-spin' : ''}`}
                />
              </button>
            </div>

            {/* Subtle hairline divider */}
            <div className="my-5 border-t border-white/[0.08]" />

            {/* Active Iqama Window Banner (appears automatically during post-Adhan Iqama window) */}
            {snapshot.activeIqama && (
              <div className="mb-5 p-4 rounded-xl border border-emerald-400/35 bg-emerald-500/10">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-emerald-300">
                      Iqama Countdown · {snapshot.activeIqama.label}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-300">
                      Congregation at{' '}
                      <span className="font-mono-tabular text-slate-100">
                        {formatPrayerClock(
                          snapshot.activeIqama.iqamaTime,
                          settings.timeFormat
                        )}
                      </span>
                    </p>
                  </div>
                  <p className="font-mono-tabular text-2xl font-semibold text-emerald-200 tracking-tight">
                    {formatCountdown(snapshot.activeIqama.remainingMs)}
                  </p>
                </div>
                <div className="mt-3 h-1.5 w-full rounded-full bg-slate-900/70 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-transform duration-500 origin-left"
                    style={{
                      transform: `scaleX(${snapshot.activeIqama.progress / 100})`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Focal Anchor: Next Prayer & Live Countdown */}
            <div className="py-2">
              <div className="flex items-baseline justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-400">Next Prayer</p>
                  <div className="mt-1 flex items-baseline gap-3">
                    <h1 className="font-display text-4xl sm:text-[2.75rem] leading-none font-bold text-slate-50 tracking-tight">
                      {snapshot.nextPrayerLabel}
                    </h1>
                    <span className="font-arabic text-2xl sm:text-3xl text-amber-300/95 leading-none">
                      {snapshot.nextPrayerArabic}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-slate-400">Adhan</p>
                  <p className="mt-1 font-mono-tabular text-lg font-medium text-amber-200">
                    {formatPrayerClock(snapshot.nextPrayerTime, settings.timeFormat)}
                  </p>
                </div>
              </div>

              {/* Dominant Tabular Countdown */}
              <div className="mt-6">
                <p className="font-mono-tabular text-5xl sm:text-[3.5rem] leading-none font-semibold tracking-tight text-white">
                  {formatCountdown(snapshot.countdownMs)}
                </p>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                  <span>
                    Active window:{' '}
                    <span className="text-slate-200 font-medium">
                      {snapshot.currentPrayerLabel}
                    </span>{' '}
                    ({snapshot.currentPrayerArabic})
                  </span>
                  <span className="font-mono-tabular text-slate-300">
                    {Math.round(snapshot.windowProgress)}% elapsed
                  </span>
                </div>

                {/* Hairline progress bar */}
                <div
                  className="mt-2.5 h-1.5 w-full rounded-full bg-white/[0.08] overflow-hidden"
                  role="progressbar"
                  aria-valuenow={Math.round(snapshot.windowProgress)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Current prayer window progress"
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-300 to-amber-400 transition-transform duration-500 origin-left"
                    style={{
                      transform: `scaleX(${Math.max(0.02, snapshot.windowProgress / 100)})`,
                    }}
                  />
                </div>
              </div>

              {/* Quiet Qibla & System Tray Preview Line */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <Compass className="w-3.5 h-3.5 text-amber-300" />
                  <span>Qibla</span>
                  <span className="font-mono-tabular text-slate-100">
                    {snapshot.qiblaDegrees}°
                  </span>
                </span>
                <span className="font-mono-tabular text-slate-400">
                  Tray: {snapshot.nextPrayerLabel} in{' '}
                  {formatShortCountdown(snapshot.countdownMs)}
                </span>
              </div>
            </div>
          </div>

          {/* Bottom Controls: Audio, Pinning & Quick Backdrop Switcher */}
          <div className="mt-6 pt-5 border-t border-white/[0.08] space-y-5">
            {/* Functional Quick Actions */}
            <div className="flex flex-wrap items-center gap-2">
              {isAudioPlaying ? (
                <button
                  type="button"
                  onClick={onStopAudio}
                  className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-rose-500/20 border border-rose-400/40 text-xs font-medium text-rose-100 hover:bg-rose-500/30 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/60"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  <span>Stop Audio</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onTestAdhan}
                  className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-amber-400/15 border border-amber-400/35 text-xs font-medium text-amber-100 hover:bg-amber-400/25 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60"
                >
                  <Volume2 className="w-3.5 h-3.5 text-amber-300" />
                  <span>Play Adhan</span>
                </button>
              )}

              <button
                type="button"
                onClick={onTestIqama}
                className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/[0.1] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60"
              >
                <BellRing className="w-3.5 h-3.5 text-emerald-300" />
                <span>Play Iqama</span>
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                aria-pressed={settings.muted}
                title={settings.muted ? 'Unmute Adhan audio' : 'Mute Adhan audio'}
                className={`inline-flex items-center justify-center min-h-[40px] min-w-[40px] px-2.5 rounded-xl border text-xs font-medium transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 ${
                  settings.muted
                    ? 'bg-slate-800/80 border-white/15 text-slate-400'
                    : 'bg-white/[0.05] border-white/10 text-slate-200 hover:bg-white/[0.1]'
                }`}
              >
                {settings.muted ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={onToggleLock}
                aria-pressed={settings.positionLocked}
                title={
                  settings.positionLocked
                    ? 'Widget position locked on desktop'
                    : 'Lock widget position on desktop'
                }
                className={`inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 ${
                  settings.positionLocked
                    ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                    : 'bg-white/[0.05] border-white/10 text-slate-300 hover:bg-white/[0.1]'
                }`}
              >
                {settings.positionLocked ? (
                  <Lock className="w-3.5 h-3.5" />
                ) : (
                  <Unlock className="w-3.5 h-3.5" />
                )}
                <span>{settings.positionLocked ? 'Locked on Desktop' : 'Desktop Layer'}</span>
              </button>
            </div>

            {/* Quick Mosque Backdrop Switcher */}
            <div>
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span>Sanctuary Backdrop</span>
                <span className="text-slate-300">
                  {BACKDROP_OPTIONS.find((b) => b.id === settings.backdropId)?.name}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {BACKDROP_OPTIONS.map((bg) => {
                  const isActive = bg.id === settings.backdropId;
                  return (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => onSelectBackdrop(bg.id)}
                      aria-label={`Switch backdrop to ${bg.name}`}
                      aria-pressed={isActive}
                      className={`group relative h-12 rounded-lg overflow-hidden border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                        isActive
                          ? 'border-amber-300 ring-1 ring-amber-300/40'
                          : 'border-white/10 opacity-75 hover:opacity-100 hover:border-white/30'
                      }`}
                      style={{ background: bg.fallbackGradient }}
                    >
                      {bg.imageUrl ? (
                        <img
                          src={bg.imageUrl}
                          alt={bg.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full islamic-lattice flex items-center justify-center">
                          <span className="w-2.5 h-2.5 rotate-45 border border-amber-300/60" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN: Today's 6 Prayer Times + Integrated 5-Prayer Daily Log */}
        <section
          aria-label="Daily prayer times schedule and prayer log"
          className="lg:col-span-7 flex flex-col justify-between rounded-2xl border border-white/[0.11] backdrop-blur-xl p-6 sm:p-7"
          style={{
            backgroundColor: `rgba(11, 17, 32, ${surfaceAlpha})`,
          }}
        >
          <div>
            {/* Section Heading & Unboxed Calculation Metadata */}
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-white/[0.08]">
              <h2 className="font-display text-2xl font-bold text-slate-50 tracking-tight">
                Daily Prayer Schedule
              </h2>
              <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-400">
                <span>{methodMeta?.label ?? settings.calculationMethod}</span>
                <span aria-hidden="true">·</span>
                <span>{settings.madhab === 'hanafi' ? 'Hanafi Asr' : 'Standard Asr'}</span>
              </div>
            </div>

            {/* Schedule Rows */}
            <div className="divide-y divide-white/[0.07]">
              {snapshot.entries.map((entry) => {
                const isObligatory = entry.isObligatory;
                const status: PrayerLogStatus = isObligatory
                  ? todayRecord[entry.key as ObligatoryPrayerKey]
                  : 'unlogged';

                const rowHighlight = entry.isCurrent
                  ? 'bg-amber-400/[0.09] -mx-3 px-3 rounded-xl border border-amber-300/30 my-1'
                  : entry.isNext
                  ? 'bg-emerald-400/[0.06] -mx-3 px-3 rounded-xl border border-emerald-400/20 my-1'
                  : '';

                return (
                  <div
                    key={entry.key}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5 transition-colors ${rowHighlight}`}
                  >
                    {/* Prayer Name & Arabic Calligraphy */}
                    <div className="flex items-baseline justify-between sm:justify-start gap-3 min-w-[165px]">
                      <div>
                        <div className="flex items-baseline gap-2.5">
                          <span
                            className={`text-base font-semibold ${
                              entry.isCurrent
                                ? 'text-amber-200'
                                : entry.isNext
                                ? 'text-emerald-200'
                                : 'text-slate-100'
                            }`}
                          >
                            {entry.label}
                          </span>
                          <span className="font-arabic text-lg text-slate-300/90">
                            {entry.arabicLabel}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                          {entry.isCurrent && (
                            <span className="text-amber-300 font-medium">
                              Active Window
                            </span>
                          )}
                          {!entry.isCurrent && entry.isNext && (
                            <span className="text-emerald-300 font-medium">
                              Up Next
                            </span>
                          )}
                          {!entry.isCurrent && !entry.isNext && (
                            <span>
                              {entry.isObligatory
                                ? entry.isPassed
                                  ? 'Elapsed'
                                  : 'Upcoming'
                                : 'Solar Marker'}
                            </span>
                          )}
                          {entry.iqamaTime && entry.iqamaOffsetMinutes !== null && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-tabular">
                                Iqama{' '}
                                {formatPrayerClock(
                                  entry.iqamaTime,
                                  settings.timeFormat
                                )}{' '}
                                (+{entry.iqamaOffsetMinutes}m)
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Mobile Adhan Clock */}
                      <span
                        className={`sm:hidden font-mono-tabular text-base font-semibold ${
                          entry.isCurrent
                            ? 'text-amber-200'
                            : entry.isNext
                            ? 'text-emerald-200'
                            : 'text-slate-100'
                        }`}
                      >
                        {formatPrayerClock(entry.time, settings.timeFormat)}
                      </span>
                    </div>

                    {/* Desktop Adhan Clock + Daily Prayer Log Control */}
                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <span
                        className={`hidden sm:inline-block font-mono-tabular text-base font-semibold min-w-[84px] text-right ${
                          entry.isCurrent
                            ? 'text-amber-200'
                            : entry.isNext
                            ? 'text-emerald-200'
                            : 'text-slate-100'
                        }`}
                      >
                        {formatPrayerClock(entry.time, settings.timeFormat)}
                      </span>

                      {isObligatory ? (
                        <PrayerStatusControl
                          prayerLabel={entry.label}
                          status={status}
                          onChange={(nextStatus) =>
                            onUpdatePrayerLog(
                              entry.key as ObligatoryPrayerKey,
                              nextStatus
                            )
                          }
                        />
                      ) : (
                        <span className="text-xs text-slate-500 min-w-[206px] text-right pr-2">
                          Sunrise reference
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quiet Footer Summary Strip: Streaks & Today's Adherence */}
          <div className="mt-5 pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300">
              <span>
                Today:{' '}
                <strong className="font-mono-tabular text-slate-100">
                  {streaks.todayCompleted}/5
                </strong>{' '}
                prayed
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>
                Streak:{' '}
                <strong className="font-mono-tabular text-amber-300">
                  {streaks.currentStreak}{' '}
                  {streaks.currentStreak === 1 ? 'day' : 'days'}
                </strong>
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>
                7-Day Rate:{' '}
                <strong className="font-mono-tabular text-emerald-300">
                  {streaks.weeklyRate}%
                </strong>
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenTracker}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300 hover:text-amber-200 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 rounded"
            >
              <span>7-Day Streak Log</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
