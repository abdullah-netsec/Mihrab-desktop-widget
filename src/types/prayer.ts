export type ObligatoryPrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type PrayerLogStatus = 'unlogged' | 'on_time' | 'late' | 'missed';

export type CalculationMethodId =
  | 'UmmAlQura'
  | 'MuslimWorldLeague'
  | 'NorthAmerica'
  | 'Egyptian'
  | 'Karachi'
  | 'Dubai'
  | 'Qatar'
  | 'Kuwait'
  | 'MoonsightingCommittee'
  | 'Turkey'
  | 'Singapore';

export type MadhabId = 'shafi' | 'hanafi';

export type MuadhinProfileId =
  | 'makkah'
  | 'madinah'
  | 'mishary'
  | 'qatami'
  | 'custom';

export type IqamaVoiceId = 'iqama_makkah' | 'iqama_madinah' | 'iqama_short';

export type BackdropId =
  | 'makkah'
  | 'madinah'
  | 'quds'
  | 'grand_mosque'
  | 'midnight_geometric';

export type AppTab = 'widget' | 'tracker' | 'settings' | 'desktop';

export interface CityLocation {
  name: string;
  country: string;
  latitude: number;
  longitude: number;
  method?: CalculationMethodId;
  source?: 'gps' | 'ip' | 'manual';
}

export interface IqamaOffsets {
  fajr: number;
  dhuhr: number;
  asr: number;
  maghrib: number;
  isha: number;
}

export interface WidgetSettings {
  location: CityLocation;
  calculationMethod: CalculationMethodId;
  madhab: MadhabId;
  timeFormat: '12h' | '24h';
  backdropId: BackdropId;
  backdropDimness: number; // 45 to 90 (%)
  glassOpacity: number; // 55 to 95 (%)
  muadhin: MuadhinProfileId;
  iqamaVoice: IqamaVoiceId;
  customAudioDataUrl: string | null;
  customAudioName: string | null;
  volume: number; // 0 to 1
  muted: boolean;
  vibrate: boolean;
  notificationsEnabled: boolean;
  iqamaReminderEnabled: boolean;
  iqamaOffsets: IqamaOffsets;
  positionLocked: boolean;
  desktopPosition: { x: number; y: number };
  autoStartOnBoot: boolean;
  compactMode: boolean;
}

export interface PrayerTimeEntry {
  key: PrayerKey;
  label: string;
  arabicLabel: string;
  time: Date;
  iqamaTime: Date | null;
  iqamaOffsetMinutes: number | null;
  isObligatory: boolean;
  isCurrent: boolean;
  isNext: boolean;
  isPassed: boolean;
}

export interface PrayerScheduleSnapshot {
  entries: PrayerTimeEntry[];
  currentPrayer: PrayerKey | 'none';
  currentPrayerLabel: string;
  currentPrayerArabic: string;
  nextPrayer: PrayerKey;
  nextPrayerLabel: string;
  nextPrayerArabic: string;
  nextPrayerTime: Date;
  countdownMs: number;
  windowProgress: number; // 0 to 100
  activeIqama: {
    prayer: ObligatoryPrayerKey;
    label: string;
    arabicLabel: string;
    iqamaTime: Date;
    remainingMs: number;
    progress: number;
  } | null;
  qiblaDegrees: number;
  hijriDate: string;
  gregorianDate: string;
  dateKey: string;
}

export type DailyLogRecord = Record<ObligatoryPrayerKey, PrayerLogStatus>;

export type PrayerLogHistory = Record<string, DailyLogRecord>;

export interface StreakSummary {
  currentStreak: number;
  longestStreak: number;
  todayCompleted: number;
  todayOnTime: number;
  weeklyRate: number;
  weeklyLogged: number;
  weeklyPossible: number;
  last7Days: Array<{
    dateKey: string;
    dayShort: string;
    dayNum: string;
    record: DailyLogRecord;
    completedCount: number;
    onTimeCount: number;
  }>;
}

export interface InAppAlert {
  id: string;
  kind: 'adhan' | 'iqama' | 'info';
  title: string;
  arabicTitle?: string;
  body: string;
  timestamp: Date;
}
