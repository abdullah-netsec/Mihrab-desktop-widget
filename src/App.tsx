import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarCheck2,
  Clock,
  Layers,
  SlidersHorizontal,
  Square,
  X,
} from 'lucide-react';
import { BackdropLayer } from './components/BackdropLayer';
import { CompactFloatingWidget } from './components/CompactFloatingWidget';
import { DesktopBuildView } from './components/DesktopBuildView';
import { ExpandedWidgetView } from './components/ExpandedWidgetView';
import { SettingsView } from './components/SettingsView';
import { TrackerView } from './components/TrackerView';
import {
  AppTab,
  BackdropId,
  CityLocation,
  InAppAlert,
  ObligatoryPrayerKey,
  PrayerLogHistory,
  PrayerLogStatus,
  WidgetSettings,
} from './types/prayer';
import {
  playAdhanAudio,
  playIqamaAlertAudio,
  requestNotificationPermission,
  sendDesktopNotification,
  stopAdhanAudio,
  syncTauriDesktopLock,
  syncTauriTrayTitle,
} from './utils/audioNotificationEngine';
import {
  computePrayerSnapshot,
  detectLocationViaGPS,
  detectLocationViaIP,
  formatPrayerClock,
  formatShortCountdown,
} from './utils/prayerEngine';
import {
  computeStreakSummary,
  createEmptyDailyRecord,
  loadPrayerLogs,
  loadSettings,
  savePrayerLogs,
  saveSettings,
  updatePrayerStatusInHistory,
} from './utils/storage';

const NAV_ITEMS: Array<{ id: AppTab; label: string; icon: typeof Clock }> = [
  { id: 'widget', label: 'Widget', icon: Clock },
  { id: 'tracker', label: 'Tracker', icon: CalendarCheck2 },
  { id: 'settings', label: 'Settings', icon: SlidersHorizontal },
  { id: 'desktop', label: 'Desktop Build', icon: Layers },
];

export default function App() {
  const [settings, setSettings] = useState<WidgetSettings>(() => loadSettings());
  const [logs, setLogs] = useState<PrayerLogHistory>(() => loadPrayerLogs());
  const [activeTab, setActiveTab] = useState<AppTab>('widget');
  const [now, setNow] = useState<Date>(() => new Date());
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const [activeAlert, setActiveAlert] = useState<InAppAlert | null>(null);
  const [notificationPermission, setNotificationPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );

  // Tracks which prayer Adhan / Iqama notifications already fired today
  const firedEventsRef = useRef<Set<string>>(new Set());

  // 1-second real-time ticker
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Persist settings locally
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // Persist prayer logs locally
  useEffect(() => {
    savePrayerLogs(logs);
  }, [logs]);

  // Sync Tauri desktop-layer lock state when running natively
  useEffect(() => {
    syncTauriDesktopLock(settings.positionLocked);
  }, [settings.positionLocked]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => stopAdhanAudio();
  }, []);

  const snapshot = useMemo(
    () => computePrayerSnapshot(settings, now),
    [settings, now]
  );

  // Sync system tray title with next prayer countdown in native desktop host
  useEffect(() => {
    syncTauriTrayTitle(
      `${snapshot.nextPrayerLabel} -${formatShortCountdown(snapshot.countdownMs)}`
    );
  }, [snapshot.nextPrayerLabel, snapshot.countdownMs]);

  const streaks = useMemo(() => computeStreakSummary(logs, now), [logs, now]);

  const todayRecord = useMemo(
    () => logs[snapshot.dateKey] ?? createEmptyDailyRecord(),
    [logs, snapshot.dateKey]
  );

  const triggerAdhanAlert = useCallback(
    (prayerLabel: string, arabicLabel: string, timeLabel: string) => {
      setActiveAlert({
        id: `${Date.now()}-adhan`,
        kind: 'adhan',
        title: `Time for ${prayerLabel} Prayer`,
        arabicTitle: arabicLabel,
        body: `Adhan at ${timeLabel} · ${settings.location.name}`,
        timestamp: new Date(),
      });

      if (settings.notificationsEnabled) {
        sendDesktopNotification(
          `Mihrab · ${prayerLabel} (${arabicLabel})`,
          `It is now time for ${prayerLabel} prayer (${timeLabel}).`
        );
      }

      const started = playAdhanAudio({
        profile: settings.muadhin,
        volume: settings.volume,
        muted: settings.muted,
        vibrate: settings.vibrate,
        customAudioDataUrl: settings.customAudioDataUrl,
        onEnded: () => setIsAudioPlaying(false),
        onError: (msg) => {
          setIsAudioPlaying(false);
          setActiveAlert({
            id: `${Date.now()}-adhan-err`,
            kind: 'adhan',
            title: `Time for ${prayerLabel} Prayer`,
            arabicTitle: arabicLabel,
            body: msg,
            timestamp: new Date(),
          });
        },
      });
      setIsAudioPlaying(started);
    },
    [
      settings.customAudioDataUrl,
      settings.location.name,
      settings.muadhin,
      settings.muted,
      settings.notificationsEnabled,
      settings.vibrate,
      settings.volume,
    ]
  );

  const triggerIqamaAlert = useCallback(
    (prayerLabel: string, _arabicLabel: string, offsetMinutes: number) => {
      setActiveAlert({
        id: `${Date.now()}-iqama`,
        kind: 'iqama',
        title: `${prayerLabel} Iqama`,
        arabicTitle: 'قَدْ قَامَتِ الصَّلَاةُ',
        body: `Congregation starting (+${offsetMinutes} min after Adhan).`,
        timestamp: new Date(),
      });

      if (settings.notificationsEnabled) {
        sendDesktopNotification(
          `Mihrab · ${prayerLabel} Iqama (قَدْ قَامَتِ الصَّلَاةُ)`,
          `${prayerLabel} congregation is beginning now.`
        );
      }

      const started = playIqamaAlertAudio({
        iqamaVoice: settings.iqamaVoice,
        volume: settings.volume,
        muted: settings.muted,
        vibrate: settings.vibrate,
        onEnded: () => setIsAudioPlaying(false),
        onError: (msg) => {
          setIsAudioPlaying(false);
          setActiveAlert({
            id: `${Date.now()}-iqama-err`,
            kind: 'iqama',
            title: `${prayerLabel} Iqama`,
            arabicTitle: 'قَدْ قَامَتِ الصَّلَاةُ',
            body: msg,
            timestamp: new Date(),
          });
        },
      });
      setIsAudioPlaying(started);
    },
    [
      settings.iqamaVoice,
      settings.muted,
      settings.notificationsEnabled,
      settings.vibrate,
      settings.volume,
    ]
  );

  // Automatic real-time Adhan & Iqama Scheduler (fires within 3-second tolerance of exact minute)
  useEffect(() => {
    const nowMs = now.getTime();
    for (const entry of snapshot.entries) {
      if (!entry.isObligatory) continue;

      const adhanKey = `${snapshot.dateKey}-${entry.key}-adhan`;
      const adhanDiff = nowMs - entry.time.getTime();
      if (adhanDiff >= 0 && adhanDiff < 3500 && !firedEventsRef.current.has(adhanKey)) {
        firedEventsRef.current.add(adhanKey);
        triggerAdhanAlert(
          entry.label,
          entry.arabicLabel,
          formatPrayerClock(entry.time, settings.timeFormat)
        );
      }

      if (
        settings.iqamaReminderEnabled &&
        entry.iqamaTime &&
        entry.iqamaOffsetMinutes !== null
      ) {
        const iqamaKey = `${snapshot.dateKey}-${entry.key}-iqama`;
        const iqamaDiff = nowMs - entry.iqamaTime.getTime();
        if (
          iqamaDiff >= 0 &&
          iqamaDiff < 3500 &&
          !firedEventsRef.current.has(iqamaKey)
        ) {
          firedEventsRef.current.add(iqamaKey);
          triggerIqamaAlert(
            entry.label,
            entry.arabicLabel,
            entry.iqamaOffsetMinutes
          );
        }
      }
    }
  }, [
    now,
    settings.iqamaReminderEnabled,
    settings.timeFormat,
    snapshot.dateKey,
    snapshot.entries,
    triggerAdhanAlert,
    triggerIqamaAlert,
  ]);

  const handleUpdateSettings = useCallback((patch: Partial<WidgetSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectCity = useCallback((city: CityLocation) => {
    setSettings((prev) => ({
      ...prev,
      location: city,
      calculationMethod: city.method ?? prev.calculationMethod,
    }));
    setLocationMessage(`Location set to ${city.name}, ${city.country}.`);
  }, []);

  const handleDetectGPS = useCallback(async () => {
    setIsDetectingLocation(true);
    setLocationMessage(null);
    try {
      const city = await detectLocationViaGPS();
      handleSelectCity(city);
    } catch {
      try {
        const ipCity = await detectLocationViaIP();
        handleSelectCity(ipCity);
        setLocationMessage(
          `GPS unavailable; detected ${ipCity.name}, ${ipCity.country} via IP.`
        );
      } catch {
        setLocationMessage(
          'Automatic detection unavailable in this sandbox. Select any city manually below.'
        );
      }
    } finally {
      setIsDetectingLocation(false);
    }
  }, [handleSelectCity]);

  const handleDetectIP = useCallback(async () => {
    setIsDetectingLocation(true);
    setLocationMessage(null);
    try {
      const ipCity = await detectLocationViaIP();
      handleSelectCity(ipCity);
    } catch {
      setLocationMessage(
        'IP lookup could not be reached. Please choose your city from the directory.'
      );
    } finally {
      setIsDetectingLocation(false);
    }
  }, [handleSelectCity]);

  const handleUpdateTodayPrayer = useCallback(
    (prayer: ObligatoryPrayerKey, status: PrayerLogStatus) => {
      setLogs((prev) =>
        updatePrayerStatusInHistory(prev, snapshot.dateKey, prayer, status)
      );
    },
    [snapshot.dateKey]
  );

  const handleUpdateAnyDayPrayer = useCallback(
    (dateKey: string, prayer: ObligatoryPrayerKey, status: PrayerLogStatus) => {
      setLogs((prev) => updatePrayerStatusInHistory(prev, dateKey, prayer, status));
    },
    []
  );

  const handleStopAudio = useCallback(() => {
    stopAdhanAudio();
    setIsAudioPlaying(false);
  }, []);

  const handleTestAdhan = useCallback(() => {
    triggerAdhanAlert(
      snapshot.nextPrayerLabel,
      snapshot.nextPrayerArabic,
      formatPrayerClock(snapshot.nextPrayerTime, settings.timeFormat)
    );
  }, [
    settings.timeFormat,
    snapshot.nextPrayerArabic,
    snapshot.nextPrayerLabel,
    snapshot.nextPrayerTime,
    triggerAdhanAlert,
  ]);

  const handleTestIqama = useCallback(() => {
    const key =
      snapshot.nextPrayer === 'sunrise' ? 'dhuhr' : (snapshot.nextPrayer as ObligatoryPrayerKey);
    triggerIqamaAlert(
      snapshot.nextPrayerLabel,
      snapshot.nextPrayerArabic,
      settings.iqamaOffsets[key] ?? 15
    );
  }, [
    settings.iqamaOffsets,
    snapshot.nextPrayer,
    snapshot.nextPrayerArabic,
    snapshot.nextPrayerLabel,
    triggerIqamaAlert,
  ]);

  const handleRequestNotifications = useCallback(async () => {
    const result = await requestNotificationPermission();
    setNotificationPermission(result);
  }, []);

  const handleSelectBackdrop = useCallback((backdropId: BackdropId) => {
    setSettings((prev) => ({ ...prev, backdropId }));
  }, []);

  return (
    <div className="min-h-screen flex flex-col text-slate-100 pb-16 md:pb-0">
      {/* Full-bleed dimmed mosque architectural photography */}
      <BackdropLayer
        backdropId={settings.backdropId}
        dimness={settings.backdropDimness}
      />

      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#080d18]/75 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('widget');
              handleUpdateSettings({ compactMode: false });
            }}
            className="font-display text-2xl font-bold tracking-tight text-amber-200 hover:text-amber-100 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 rounded"
          >
            Mihrab
          </button>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    if (item.id !== 'widget' && settings.compactMode) {
                      handleUpdateSettings({ compactMode: false });
                    }
                  }}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60 ${
                    isActive
                      ? 'border-amber-300 text-slate-50'
                      : 'border-transparent text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('widget');
                handleUpdateSettings({ compactMode: !settings.compactMode });
              }}
              className="min-h-[38px] px-4 py-2 rounded-xl bg-amber-400/15 border border-amber-300/35 text-xs font-semibold text-amber-100 hover:bg-amber-400/25 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/60"
            >
              {settings.compactMode && activeTab === 'widget'
                ? 'Expanded View'
                : 'Desktop Widget'}
            </button>
          </div>
        </div>
      </header>

      {/* Active Adhan / Iqama In-App Notification Banner */}
      {activeAlert && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-2xl border border-amber-300/40 bg-[#0b1222]/95 backdrop-blur-xl p-4 shadow-2xl shadow-black/70"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-2">
                <p className="text-sm font-semibold text-amber-100">
                  {activeAlert.title}
                </p>
                {activeAlert.arabicTitle && (
                  <span className="font-arabic text-base text-amber-300">
                    {activeAlert.arabicTitle}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-300">{activeAlert.body}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                handleStopAudio();
                setActiveAlert(null);
              }}
              aria-label="Dismiss notification"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {isAudioPlaying && (
            <div className="mt-3 pt-3 border-t border-white/10 flex justify-end">
              <button
                type="button"
                onClick={handleStopAudio}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 border border-rose-400/35 text-xs font-medium text-rose-100 hover:bg-rose-500/30"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Stop Audio</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'widget' &&
          (settings.compactMode ? (
            <CompactFloatingWidget
              settings={settings}
              snapshot={snapshot}
              todayRecord={todayRecord}
              streaks={streaks}
              isAudioPlaying={isAudioPlaying}
              onUpdatePrayerLog={handleUpdateTodayPrayer}
              onToggleLock={() =>
                handleUpdateSettings({
                  positionLocked: !settings.positionLocked,
                })
              }
              onPositionChange={(desktopPosition) =>
                handleUpdateSettings({ desktopPosition })
              }
              onToggleMute={() =>
                handleUpdateSettings({ muted: !settings.muted })
              }
              onTestAdhan={handleTestAdhan}
              onStopAudio={handleStopAudio}
              onExitCompact={() => handleUpdateSettings({ compactMode: false })}
            />
          ) : (
            <ExpandedWidgetView
              settings={settings}
              snapshot={snapshot}
              todayRecord={todayRecord}
              streaks={streaks}
              isAudioPlaying={isAudioPlaying}
              isDetectingLocation={isDetectingLocation}
              onUpdatePrayerLog={handleUpdateTodayPrayer}
              onSelectBackdrop={handleSelectBackdrop}
              onToggleLock={() =>
                handleUpdateSettings({
                  positionLocked: !settings.positionLocked,
                })
              }
              onToggleMute={() =>
                handleUpdateSettings({ muted: !settings.muted })
              }
              onTestAdhan={handleTestAdhan}
              onStopAudio={handleStopAudio}
              onTestIqama={handleTestIqama}
              onDetectLocation={handleDetectGPS}
              onOpenTracker={() => setActiveTab('tracker')}
            />
          ))}

        {activeTab === 'tracker' && (
          <TrackerView
            streaks={streaks}
            history={logs}
            glassOpacity={settings.glassOpacity}
            onUpdateCell={handleUpdateAnyDayPrayer}
            onResetLogs={() => setLogs({})}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            notificationPermission={notificationPermission}
            isAudioPlaying={isAudioPlaying}
            isDetectingLocation={isDetectingLocation}
            locationMessage={locationMessage}
            onUpdateSettings={handleUpdateSettings}
            onSelectCity={handleSelectCity}
            onDetectGPS={handleDetectGPS}
            onDetectIP={handleDetectIP}
            onRequestNotifications={handleRequestNotifications}
            onTestAdhan={handleTestAdhan}
            onStopAudio={handleStopAudio}
            onTestIqama={handleTestIqama}
          />
        )}

        {activeTab === 'desktop' && (
          <DesktopBuildView glassOpacity={settings.glassOpacity} />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (<= 15% viewport height cap) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-[#080d18]/92 backdrop-blur-xl border-t border-white/10 grid grid-cols-4 items-center"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center h-full transition-colors ${
                isActive ? 'text-amber-300' : 'text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px] font-medium mt-0.5 whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
