import {
  DailyLogRecord,
  ObligatoryPrayerKey,
  PrayerLogHistory,
  PrayerLogStatus,
  StreakSummary,
  WidgetSettings,
} from '../types/prayer';
import { formatDateKey, OBLIGATORY_PRAYERS } from './prayerEngine';

const SETTINGS_STORAGE_KEY = 'mihrab_widget_settings_v1';
const LOGS_STORAGE_KEY = 'mihrab_prayer_logs_v1';

export const DEFAULT_SETTINGS: WidgetSettings = {
  location: {
    name: 'Makkah',
    country: 'Saudi Arabia',
    latitude: 21.4225,
    longitude: 39.8262,
    method: 'UmmAlQura',
    source: 'manual',
  },
  calculationMethod: 'UmmAlQura',
  madhab: 'shafi',
  timeFormat: '12h',
  backdropId: 'makkah',
  backdropDimness: 68,
  glassOpacity: 74,
  muadhin: 'makkah',
  iqamaVoice: 'iqama_makkah',
  customAudioDataUrl: null,
  customAudioName: null,
  volume: 0.85,
  muted: false,
  vibrate: true,
  notificationsEnabled: true,
  iqamaReminderEnabled: true,
  iqamaOffsets: {
    fajr: 20,
    dhuhr: 15,
    asr: 15,
    maghrib: 10,
    isha: 15,
  },
  positionLocked: false,
  desktopPosition: { x: 0, y: 0 },
  autoStartOnBoot: true,
  compactMode: false,
};

export function createEmptyDailyRecord(): DailyLogRecord {
  return {
    fajr: 'unlogged',
    dhuhr: 'unlogged',
    asr: 'unlogged',
    maghrib: 'unlogged',
    isha: 'unlogged',
  };
}

const VALID_MUADHINS = new Set(['makkah', 'madinah', 'mishary', 'qatami', 'custom']);
const VALID_IQAMA_VOICES = new Set(['iqama_makkah', 'iqama_madinah', 'iqama_short']);

export function loadSettings(): WidgetSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<WidgetSettings>;
    const rawMuadhin = parsed.muadhin as string | undefined;
    const migratedMuadhin =
      rawMuadhin && VALID_MUADHINS.has(rawMuadhin)
        ? (rawMuadhin as WidgetSettings['muadhin'])
        : rawMuadhin === 'madinah_bayati'
        ? 'madinah'
        : 'makkah';
    const rawIqama = parsed.iqamaVoice as string | undefined;
    const migratedIqama =
      rawIqama && VALID_IQAMA_VOICES.has(rawIqama)
        ? (rawIqama as WidgetSettings['iqamaVoice'])
        : DEFAULT_SETTINGS.iqamaVoice;

    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
      muadhin: migratedMuadhin,
      iqamaVoice: migratedIqama,
      location: {
        ...DEFAULT_SETTINGS.location,
        ...(parsed.location ?? {}),
      },
      iqamaOffsets: {
        ...DEFAULT_SETTINGS.iqamaOffsets,
        ...(parsed.iqamaOffsets ?? {}),
      },
      desktopPosition: {
        ...DEFAULT_SETTINGS.desktopPosition,
        ...(parsed.desktopPosition ?? {}),
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: WidgetSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Storage quota exceeded (e.g. large custom audio file)
  }
}

export function loadPrayerLogs(): PrayerLogHistory {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LOGS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as PrayerLogHistory;
  } catch {
    return {};
  }
}

export function savePrayerLogs(logs: PrayerLogHistory): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOGS_STORAGE_KEY, JSON.stringify(logs));
  } catch {
    // ignore storage failures
  }
}

export function cyclePrayerStatus(current: PrayerLogStatus): PrayerLogStatus {
  switch (current) {
    case 'unlogged':
      return 'on_time';
    case 'on_time':
      return 'late';
    case 'late':
      return 'missed';
    case 'missed':
      return 'unlogged';
  }
}

export function isDayComplete(record: DailyLogRecord | undefined): boolean {
  if (!record) return false;
  return OBLIGATORY_PRAYERS.every(
    (p) => record[p] === 'on_time' || record[p] === 'late'
  );
}

export function computeStreakSummary(
  history: PrayerLogHistory,
  now: Date
): StreakSummary {
  const todayKey = formatDateKey(now);
  const todayRec = history[todayKey] ?? createEmptyDailyRecord();

  const todayCompleted = OBLIGATORY_PRAYERS.filter(
    (p) => todayRec[p] === 'on_time' || todayRec[p] === 'late'
  ).length;
  const todayOnTime = OBLIGATORY_PRAYERS.filter(
    (p) => todayRec[p] === 'on_time'
  ).length;

  // Build last 7 days (oldest to newest)
  const last7Days: StreakSummary['last7Days'] = [];
  let weeklyLogged = 0;

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(now);
    d.setDate(d.getDate() - offset);
    const key = formatDateKey(d);
    const record = history[key] ?? createEmptyDailyRecord();
    const completedCount = OBLIGATORY_PRAYERS.filter(
      (p) => record[p] === 'on_time' || record[p] === 'late'
    ).length;
    const onTimeCount = OBLIGATORY_PRAYERS.filter(
      (p) => record[p] === 'on_time'
    ).length;
    weeklyLogged += completedCount;

    last7Days.push({
      dateKey: key,
      dayShort: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(d),
      dayNum: String(d.getDate()),
      record,
      completedCount,
      onTimeCount,
    });
  }

  // Current streak: consecutive days ending today (or yesterday if today is still in progress) with all 5 prayed
  let currentStreak = 0;
  const startOffset = isDayComplete(history[todayKey]) ? 0 : 1;
  for (let offset = startOffset; offset < 365; offset++) {
    const d = new Date(now);
    d.setDate(d.getDate() - offset);
    const key = formatDateKey(d);
    if (isDayComplete(history[key])) {
      currentStreak++;
    } else {
      break;
    }
  }

  // Longest streak across all recorded dates
  const completedDates = Object.keys(history)
    .filter((k) => isDayComplete(history[k]))
    .sort();

  let longestStreak = currentStreak;
  let running = 0;
  let prevTime: number | null = null;

  for (const dateStr of completedDates) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const utcDay = Date.UTC(y, m - 1, d);
    if (prevTime !== null && utcDay - prevTime === 86400000) {
      running++;
    } else {
      running = 1;
    }
    if (running > longestStreak) {
      longestStreak = running;
    }
    prevTime = utcDay;
  }

  const weeklyPossible = 35;
  const weeklyRate = Math.round((weeklyLogged / weeklyPossible) * 100);

  return {
    currentStreak,
    longestStreak,
    todayCompleted,
    todayOnTime,
    weeklyRate,
    weeklyLogged,
    weeklyPossible,
    last7Days,
  };
}

export function getStatusDisplay(status: PrayerLogStatus): {
  label: string;
  shortLabel: string;
  textClass: string;
  surfaceClass: string;
  borderClass: string;
} {
  switch (status) {
    case 'on_time':
      return {
        label: 'On Time',
        shortLabel: 'On Time',
        textClass: 'text-emerald-300',
        surfaceClass: 'bg-emerald-500/15 hover:bg-emerald-500/25',
        borderClass: 'border-emerald-400/35',
      };
    case 'late':
      return {
        label: 'Late',
        shortLabel: 'Late',
        textClass: 'text-amber-300',
        surfaceClass: 'bg-amber-500/15 hover:bg-amber-500/25',
        borderClass: 'border-amber-400/35',
      };
    case 'missed':
      return {
        label: 'Missed',
        shortLabel: 'Missed',
        textClass: 'text-rose-300',
        surfaceClass: 'bg-rose-500/15 hover:bg-rose-500/25',
        borderClass: 'border-rose-400/35',
      };
    default:
      return {
        label: 'Log',
        shortLabel: 'Unlogged',
        textClass: 'text-slate-300',
        surfaceClass: 'bg-white/[0.04] hover:bg-white/[0.09]',
        borderClass: 'border-white/10',
      };
  }
}

export function updatePrayerStatusInHistory(
  history: PrayerLogHistory,
  dateKey: string,
  prayer: ObligatoryPrayerKey,
  status: PrayerLogStatus
): PrayerLogHistory {
  const existing = history[dateKey] ?? createEmptyDailyRecord();
  return {
    ...history,
    [dateKey]: {
      ...existing,
      [prayer]: status,
    },
  };
}
