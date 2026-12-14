import {
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  Madhab,
  PrayerTimes,
  Qibla,
} from 'adhan';
import { CURATED_CITIES } from '../data/cities';
import {
  CalculationMethodId,
  CityLocation,
  MadhabId,
  ObligatoryPrayerKey,
  PrayerKey,
  PrayerScheduleSnapshot,
  PrayerTimeEntry,
  WidgetSettings,
} from '../types/prayer';

export const PRAYER_METADATA: Record<
  PrayerKey,
  { label: string; arabic: string; isObligatory: boolean }
> = {
  fajr: { label: 'Fajr', arabic: 'الفجر', isObligatory: true },
  sunrise: { label: 'Sunrise', arabic: 'الشروق', isObligatory: false },
  dhuhr: { label: 'Dhuhr', arabic: 'الظهر', isObligatory: true },
  asr: { label: 'Asr', arabic: 'العصر', isObligatory: true },
  maghrib: { label: 'Maghrib', arabic: 'المغرب', isObligatory: true },
  isha: { label: 'Isha', arabic: 'العشاء', isObligatory: true },
};

export const OBLIGATORY_PRAYERS: ObligatoryPrayerKey[] = [
  'fajr',
  'dhuhr',
  'asr',
  'maghrib',
  'isha',
];

export function getCalculationParams(
  methodId: CalculationMethodId,
  madhabId: MadhabId
): CalculationParameters {
  let params: CalculationParameters;
  switch (methodId) {
    case 'UmmAlQura':
      params = CalculationMethod.UmmAlQura();
      break;
    case 'MuslimWorldLeague':
      params = CalculationMethod.MuslimWorldLeague();
      break;
    case 'NorthAmerica':
      params = CalculationMethod.NorthAmerica();
      break;
    case 'Egyptian':
      params = CalculationMethod.Egyptian();
      break;
    case 'Karachi':
      params = CalculationMethod.Karachi();
      break;
    case 'Dubai':
      params = CalculationMethod.Dubai();
      break;
    case 'Qatar':
      params = CalculationMethod.Qatar();
      break;
    case 'Kuwait':
      params = CalculationMethod.Kuwait();
      break;
    case 'MoonsightingCommittee':
      params = CalculationMethod.MoonsightingCommittee();
      break;
    case 'Turkey':
      params = CalculationMethod.Turkey();
      break;
    case 'Singapore':
      params = CalculationMethod.Singapore();
      break;
    default:
      params = CalculationMethod.MuslimWorldLeague();
  }

  params.madhab = madhabId === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  return params;
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatHijriDate(date: Date): string {
  try {
    const formatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    return formatter.format(date);
  } catch {
    try {
      return new Intl.DateTimeFormat('en-u-ca-islamic', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(date);
    } catch {
      return 'Hijri Calendar';
    }
  }
}

export function formatGregorianDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function formatPrayerClock(date: Date, timeFormat: '12h' | '24h'): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: timeFormat === '12h',
  }).format(date);
}

export function formatCountdown(ms: number): string {
  const clamped = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
}

export function formatShortCountdown(ms: number): string {
  const clamped = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  const seconds = clamped % 60;
  return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
}

export function computePrayerSnapshot(
  settings: WidgetSettings,
  now: Date
): PrayerScheduleSnapshot {
  const coords = new Coordinates(
    settings.location.latitude,
    settings.location.longitude
  );
  const params = getCalculationParams(
    settings.calculationMethod,
    settings.madhab
  );

  const todayTimes = new PrayerTimes(coords, now, params);

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayTimes = new PrayerTimes(coords, yesterday, params);

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowTimes = new PrayerTimes(coords, tomorrow, params);

  const rawOrder: Array<{ key: PrayerKey; time: Date }> = [
    { key: 'fajr', time: todayTimes.fajr },
    { key: 'sunrise', time: todayTimes.sunrise },
    { key: 'dhuhr', time: todayTimes.dhuhr },
    { key: 'asr', time: todayTimes.asr },
    { key: 'maghrib', time: todayTimes.maghrib },
    { key: 'isha', time: todayTimes.isha },
  ];

  const nowMs = now.getTime();

  // Determine current prayer window & next prayer
  let currentKey: PrayerKey | 'none' = 'none';
  let nextKey: PrayerKey = 'fajr';
  let nextTime: Date = tomorrowTimes.fajr;
  let windowStartMs = yesterdayTimes.isha.getTime();
  let windowEndMs = todayTimes.fajr.getTime();

  if (nowMs < todayTimes.fajr.getTime()) {
    currentKey = 'isha';
    nextKey = 'fajr';
    nextTime = todayTimes.fajr;
    windowStartMs = yesterdayTimes.isha.getTime();
    windowEndMs = todayTimes.fajr.getTime();
  } else if (nowMs < todayTimes.sunrise.getTime()) {
    currentKey = 'fajr';
    nextKey = 'sunrise';
    nextTime = todayTimes.sunrise;
    windowStartMs = todayTimes.fajr.getTime();
    windowEndMs = todayTimes.sunrise.getTime();
  } else if (nowMs < todayTimes.dhuhr.getTime()) {
    currentKey = 'sunrise';
    nextKey = 'dhuhr';
    nextTime = todayTimes.dhuhr;
    windowStartMs = todayTimes.sunrise.getTime();
    windowEndMs = todayTimes.dhuhr.getTime();
  } else if (nowMs < todayTimes.asr.getTime()) {
    currentKey = 'dhuhr';
    nextKey = 'asr';
    nextTime = todayTimes.asr;
    windowStartMs = todayTimes.dhuhr.getTime();
    windowEndMs = todayTimes.asr.getTime();
  } else if (nowMs < todayTimes.maghrib.getTime()) {
    currentKey = 'asr';
    nextKey = 'maghrib';
    nextTime = todayTimes.maghrib;
    windowStartMs = todayTimes.asr.getTime();
    windowEndMs = todayTimes.maghrib.getTime();
  } else if (nowMs < todayTimes.isha.getTime()) {
    currentKey = 'maghrib';
    nextKey = 'isha';
    nextTime = todayTimes.isha;
    windowStartMs = todayTimes.maghrib.getTime();
    windowEndMs = todayTimes.isha.getTime();
  } else {
    currentKey = 'isha';
    nextKey = 'fajr';
    nextTime = tomorrowTimes.fajr;
    windowStartMs = todayTimes.isha.getTime();
    windowEndMs = tomorrowTimes.fajr.getTime();
  }

  const totalWindowMs = Math.max(1, windowEndMs - windowStartMs);
  const elapsedMs = Math.max(0, nowMs - windowStartMs);
  const windowProgress = Math.min(100, Math.max(0, (elapsedMs / totalWindowMs) * 100));

  // Build entries + check active Iqama window
  let activeIqama: PrayerScheduleSnapshot['activeIqama'] = null;

  const entries: PrayerTimeEntry[] = rawOrder.map(({ key, time }) => {
    const meta = PRAYER_METADATA[key];
    const iqamaOffsetMinutes = meta.isObligatory
      ? settings.iqamaOffsets[key as ObligatoryPrayerKey]
      : null;
    const iqamaTime =
      iqamaOffsetMinutes !== null
        ? new Date(time.getTime() + iqamaOffsetMinutes * 60 * 1000)
        : null;

    if (
      meta.isObligatory &&
      iqamaTime &&
      iqamaOffsetMinutes &&
      nowMs >= time.getTime() &&
      nowMs < iqamaTime.getTime()
    ) {
      const iqamaTotal = iqamaOffsetMinutes * 60 * 1000;
      const remainingMs = iqamaTime.getTime() - nowMs;
      activeIqama = {
        prayer: key as ObligatoryPrayerKey,
        label: meta.label,
        arabicLabel: meta.arabic,
        iqamaTime,
        remainingMs,
        progress: Math.min(100, Math.max(0, ((iqamaTotal - remainingMs) / iqamaTotal) * 100)),
      };
    }

    const isCurrent =
      currentKey === key &&
      !(key === 'isha' && nowMs < todayTimes.fajr.getTime());
    const isNext = nextKey === key;
    const isPassed = nowMs > time.getTime() && !isCurrent;

    return {
      key,
      label: meta.label,
      arabicLabel: meta.arabic,
      time,
      iqamaTime,
      iqamaOffsetMinutes,
      isObligatory: meta.isObligatory,
      isCurrent,
      isNext,
      isPassed,
    };
  });

  const qiblaDegrees = Math.round(Qibla(coords));

  const currentMeta = PRAYER_METADATA[currentKey];
  const nextMeta = PRAYER_METADATA[nextKey];

  return {
    entries,
    currentPrayer: currentKey,
    currentPrayerLabel: currentMeta.label,
    currentPrayerArabic: currentMeta.arabic,
    nextPrayer: nextKey,
    nextPrayerLabel: nextMeta.label,
    nextPrayerArabic: nextMeta.arabic,
    nextPrayerTime: nextTime,
    countdownMs: Math.max(0, nextTime.getTime() - nowMs),
    windowProgress,
    activeIqama,
    qiblaDegrees,
    hijriDate: formatHijriDate(now),
    gregorianDate: formatGregorianDate(now),
    dateKey: formatDateKey(now),
  };
}

function findNearestCuratedCity(lat: number, lon: number): CityLocation | null {
  let nearest: CityLocation | null = null;
  let bestDist = Infinity;
  for (const city of CURATED_CITIES) {
    const dLat = city.latitude - lat;
    const dLon = city.longitude - lon;
    const dist = Math.sqrt(dLat * dLat + dLon * dLon);
    if (dist < bestDist) {
      bestDist = dist;
      nearest = city;
    }
  }
  // Within ~1.2 degrees (~130km)
  return bestDist < 1.2 ? nearest : null;
}

export async function detectLocationViaGPS(): Promise<CityLocation> {
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    throw new Error('Geolocation is unavailable in this environment.');
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const latitude = Number(pos.coords.latitude.toFixed(4));
        const longitude = Number(pos.coords.longitude.toFixed(4));
        const nearby = findNearestCuratedCity(latitude, longitude);
        resolve({
          name: nearby ? nearby.name : 'Current Location',
          country: nearby ? nearby.country : `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`,
          latitude,
          longitude,
          method: nearby?.method,
          source: 'gps',
        });
      },
      (err) => {
        reject(new Error(err.message || 'Location permission denied.'));
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  });
}

export async function detectLocationViaIP(): Promise<CityLocation> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch('https://ipapi.co/json/', { signal: controller.signal });
    if (!res.ok) {
      throw new Error('IP lookup returned an error.');
    }
    const data = await res.json();
    if (typeof data.latitude !== 'number' || typeof data.longitude !== 'number') {
      throw new Error('Invalid IP geolocation payload.');
    }
    const nearby = findNearestCuratedCity(data.latitude, data.longitude);
    return {
      name: data.city || nearby?.name || 'Detected City',
      country: data.country_name || nearby?.country || 'Auto-detected',
      latitude: Number(data.latitude.toFixed(4)),
      longitude: Number(data.longitude.toFixed(4)),
      method: nearby?.method,
      source: 'ip',
    };
  } finally {
    window.clearTimeout(timeout);
  }
}
