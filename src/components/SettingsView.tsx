import React, { useMemo, useState } from 'react';
import {
  Bell,
  Globe,
  LocateFixed,
  Search,
  Square,
  Upload,
  Volume2,
} from 'lucide-react';
import {
  BACKDROP_OPTIONS,
  CALCULATION_METHODS,
  CURATED_CITIES,
  IQAMA_VOICE_OPTIONS,
  MUADHIN_OPTIONS,
} from '../data/cities';
import {
  CityLocation,
  ObligatoryPrayerKey,
  WidgetSettings,
} from '../types/prayer';
import { OBLIGATORY_PRAYERS, PRAYER_METADATA } from '../utils/prayerEngine';

interface SettingsViewProps {
  settings: WidgetSettings;
  notificationPermission: NotificationPermission | 'unsupported';
  isAudioPlaying: boolean;
  isDetectingLocation: boolean;
  locationMessage: string | null;
  onUpdateSettings: (patch: Partial<WidgetSettings>) => void;
  onSelectCity: (city: CityLocation) => void;
  onDetectGPS: () => void;
  onDetectIP: () => void;
  onRequestNotifications: () => void;
  onTestAdhan: () => void;
  onStopAudio: () => void;
  onTestIqama: () => void;
}

export function SettingsView({
  settings,
  notificationPermission,
  isAudioPlaying,
  isDetectingLocation,
  locationMessage,
  onUpdateSettings,
  onSelectCity,
  onDetectGPS,
  onDetectIP,
  onRequestNotifications,
  onTestAdhan,
  onStopAudio,
  onTestIqama,
}: SettingsViewProps) {
  const [cityQuery, setCityQuery] = useState('');
  const [customLat, setCustomLat] = useState(String(settings.location.latitude));
  const [customLon, setCustomLon] = useState(String(settings.location.longitude));
  const [customName, setCustomName] = useState(settings.location.name);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const filteredCities = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return CURATED_CITIES.slice(0, 12);
    return CURATED_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)
    ).slice(0, 12);
  }, [cityQuery]);

  const handleApplyCoordinates = (e: React.FormEvent) => {
    e.preventDefault();
    const lat = Number(customLat);
    const lon = Number(customLon);
    if (
      Number.isNaN(lat) ||
      Number.isNaN(lon) ||
      lat < -90 ||
      lat > 90 ||
      lon < -180 ||
      lon > 180
    ) {
      return;
    }
    onSelectCity({
      name: customName.trim() || 'Custom Location',
      country: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
      latitude: lat,
      longitude: lon,
      source: 'manual',
    });
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setUploadNotice('Choose an audio file under 4 MB for local storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateSettings({
          muadhin: 'custom',
          customAudioDataUrl: reader.result,
          customAudioName: file.name,
        });
        setUploadNotice(`Loaded "${file.name}" for Adhan playback.`);
      }
    };
    reader.readAsDataURL(file);
  };

  const surfaceAlpha = Math.min(0.92, Math.max(0.55, settings.glassOpacity / 100));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
      <div
        className="rounded-2xl border border-white/[0.11] backdrop-blur-xl p-6 sm:p-8 space-y-10"
        style={{ backgroundColor: `rgba(11, 17, 32, ${surfaceAlpha})` }}
      >
        {/* Header */}
        <div className="border-b border-white/[0.08] pb-5">
          <h1 className="font-display text-3xl font-bold text-slate-50">
            Widget Preferences
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Configure calculation methods, location, Adhan audio, Iqama reminders, and desktop widget behavior.
          </p>
        </div>

        {/* SECTION 1: Location & Prayer Calculation */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <div className="lg:col-span-4">
            <h2 className="text-base font-semibold text-slate-100">
              Location & Calculation
            </h2>
            <p className="mt-1 text-sm text-slate-400 leading-relaxed">
              Auto-detect coordinates via GPS or IP, or select any city worldwide with your preferred juristic calculation authority.
            </p>
            {locationMessage && (
              <p className="mt-3 text-xs text-amber-300">{locationMessage}</p>
            )}
          </div>

          <div className="lg:col-span-8 space-y-6">
            {/* Auto-detect buttons */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onDetectGPS}
                disabled={isDetectingLocation}
                className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-amber-400/15 border border-amber-400/35 text-xs font-medium text-amber-100 hover:bg-amber-400/25 transition-colors whitespace-nowrap disabled:opacity-50"
              >
                <LocateFixed
                  className={`w-4 h-4 text-amber-300 ${
                    isDetectingLocation ? 'animate-spin' : ''
                  }`}
                />
                <span>Detect via GPS</span>
              </button>

              <button
                type="button"
                onClick={onDetectIP}
                disabled={isDetectingLocation}
                className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/[0.1] transition-colors whitespace-nowrap disabled:opacity-50"
              >
                <Globe className="w-4 h-4 text-emerald-300" />
                <span>Detect via IP</span>
              </button>

              <span className="text-xs text-slate-400 font-mono-tabular">
                Active: {settings.location.name} ({settings.location.latitude.toFixed(3)},{' '}
                {settings.location.longitude.toFixed(3)})
              </span>
            </div>

            {/* Searchable City Directory */}
            <div>
              <label
                htmlFor="city-search"
                className="block text-xs font-medium text-slate-300 mb-2"
              >
                Quick City Override
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="city-search"
                  type="text"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  placeholder="Search Makkah, London, New York, Istanbul, Karachi..."
                  className="w-full min-h-[42px] pl-10 pr-4 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400/50"
                />
              </div>

              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                {filteredCities.map((city) => {
                  const selected =
                    city.name === settings.location.name &&
                    city.country === settings.location.country;
                  return (
                    <button
                      key={`${city.name}-${city.country}`}
                      type="button"
                      onClick={() => {
                        onSelectCity({ ...city, source: 'manual' });
                        setCustomName(city.name);
                        setCustomLat(String(city.latitude));
                        setCustomLon(String(city.longitude));
                      }}
                      className={`text-left px-3 py-2 rounded-xl border text-xs transition-colors ${
                        selected
                          ? 'bg-amber-400/15 border-amber-400/40 text-amber-100'
                          : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:bg-white/[0.07]'
                      }`}
                    >
                      <div className="font-medium truncate">{city.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {city.country}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Manual Coordinates Override */}
            <form
              onSubmit={handleApplyCoordinates}
              className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2"
            >
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Label
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-950/70 border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-amber-400/50"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Latitude
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={customLat}
                  onChange={(e) => setCustomLat(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-950/70 border border-white/10 font-mono-tabular text-xs text-slate-100 focus:outline-none focus:border-amber-400/50"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">
                  Longitude
                </label>
                <input
                  type="number"
                  step="0.0001"
                  value={customLon}
                  onChange={(e) => setCustomLon(e.target.value)}
                  className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-slate-950/70 border border-white/10 font-mono-tabular text-xs text-slate-100 focus:outline-none focus:border-amber-400/50"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full min-h-[40px] px-4 py-2 rounded-lg bg-white/[0.08] border border-white/15 text-xs font-medium text-slate-100 hover:bg-white/[0.14] transition-colors whitespace-nowrap"
                >
                  Apply Coordinates
                </button>
              </div>
            </form>

            {/* Calculation Method, Madhhab & Time Format */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="calc-method"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Calculation Authority
                </label>
                <select
                  id="calc-method"
                  value={settings.calculationMethod}
                  onChange={(e) =>
                    onUpdateSettings({
                      calculationMethod: e.target
                        .value as WidgetSettings['calculationMethod'],
                    })
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-slate-950/90 border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-amber-400/50"
                >
                  {CALCULATION_METHODS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label} ({m.angles})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="asr-madhab"
                  className="block text-xs font-medium text-slate-300 mb-1.5"
                >
                  Asr Juristic Method
                </label>
                <select
                  id="asr-madhab"
                  value={settings.madhab}
                  onChange={(e) =>
                    onUpdateSettings({
                      madhab: e.target.value as WidgetSettings['madhab'],
                    })
                  }
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-slate-950/90 border border-white/10 text-xs text-slate-100 focus:outline-none focus:border-amber-400/50"
                >
                  <option value="shafi">Standard (Shafi’i / Maliki / Hanbali)</option>
                  <option value="hanafi">Hanafi (Shadow × 2)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-300">Clock Format:</span>
              <div className="inline-flex p-1 rounded-lg bg-slate-950/70 border border-white/10">
                {(['12h', '24h'] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => onUpdateSettings({ timeFormat: fmt })}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                      settings.timeFormat === fmt
                        ? 'bg-amber-400/20 text-amber-200'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {fmt === '12h' ? '12-Hour' : '24-Hour'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="border-t border-white/[0.08]" />

        {/* SECTION 2: Adhan Audio & Iqama Reminders */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <div className="lg:col-span-4">
            <h2 className="text-base font-semibold text-slate-100">
              Adhan Audio & Iqama Alerts
            </h2>
            <p className="mt-1 text-sm text-slate-400 leading-relaxed">
              Choose an authentic Mu’adhin recording for Adhan, pick a real vocal Iqama recitation (قد قامت الصلاة), and configure per-prayer Iqama delays.
            </p>
          </div>

          <div className="lg:col-span-8 space-y-6">
            {/* Mu'adhin Selector */}
            <div>
              <p className="text-xs font-medium text-slate-300 mb-2.5">
                Adhan Mu’adhin Recording
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MUADHIN_OPTIONS.map((opt) => {
                  const selected = settings.muadhin === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({ muadhin: opt.id })}
                      className={`text-left p-3.5 rounded-xl border transition-colors ${
                        selected
                          ? 'bg-amber-400/12 border-amber-400/40'
                          : 'bg-white/[0.03] border-white/[0.08] hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-medium text-slate-100">
                          {opt.name}
                        </span>
                        <span className="text-[11px] text-amber-300/90 shrink-0">
                          {opt.origin}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Iqama Voice Selector (قد قامت الصلاة) */}
            <div>
              <p className="text-xs font-medium text-slate-300 mb-2.5">
                Iqama Voice Recording (<span className="font-arabic text-sm text-emerald-300">قَدْ قَامَتِ الصَّلَاةُ</span>)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {IQAMA_VOICE_OPTIONS.map((opt) => {
                  const selected = settings.iqamaVoice === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onUpdateSettings({ iqamaVoice: opt.id })}
                      className={`text-left p-3.5 rounded-xl border transition-colors ${
                        selected
                          ? 'bg-emerald-500/15 border-emerald-400/40'
                          : 'bg-white/[0.03] border-white/[0.08] hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-sm font-medium text-slate-100">
                          {opt.name}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-emerald-300/90">
                        {opt.origin}
                      </p>
                      <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                        {opt.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Audio File Upload */}
            <div className="flex flex-wrap items-center justify-between gap-3 py-3 px-4 rounded-xl bg-slate-950/60 border border-white/[0.08]">
              <div className="text-xs text-slate-300">
                <span className="font-medium text-slate-100">
                  Custom Mu’adhin File:
                </span>{' '}
                {settings.customAudioName ?? 'None selected'}
                {uploadNotice && (
                  <p className="mt-0.5 text-amber-300">{uploadNotice}</p>
                )}
              </div>
              <label className="inline-flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-white/[0.06] border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/[0.12] cursor-pointer whitespace-nowrap">
                <Upload className="w-3.5 h-3.5" />
                <span>Load MP3 / WAV</span>
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleAudioUpload}
                  className="sr-only"
                />
              </label>
            </div>

            {/* Audio Volume, Mute, Vibrate, Notifications */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
                  <span>Adhan Volume</span>
                  <span className="font-mono-tabular text-slate-200">
                    {Math.round(settings.volume * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={settings.volume}
                  onChange={(e) =>
                    onUpdateSettings({ volume: Number(e.target.value) })
                  }
                  className="w-full accent-amber-400"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                {isAudioPlaying ? (
                  <button
                    type="button"
                    onClick={onStopAudio}
                    className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-rose-500/20 border border-rose-400/40 text-xs font-medium text-rose-100"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" />
                    <span>Stop Audio</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onTestAdhan}
                    className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-amber-400/15 border border-amber-400/35 text-xs font-medium text-amber-100 hover:bg-amber-400/25"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Test Adhan</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onTestIqama}
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/[0.1]"
                >
                  <Bell className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Test Iqama</span>
                </button>
              </div>
            </div>

            {/* Toggles row */}
            <div className="flex flex-wrap items-center gap-6 text-xs text-slate-200">
              <label className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!settings.muted}
                  onChange={(e) =>
                    onUpdateSettings({ muted: !e.target.checked })
                  }
                  className="w-4 h-4 accent-amber-400 rounded"
                />
                <span>Play Adhan audio automatically</span>
              </label>

              <label className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.vibrate}
                  onChange={(e) =>
                    onUpdateSettings({ vibrate: e.target.checked })
                  }
                  className="w-4 h-4 accent-amber-400 rounded"
                />
                <span>Vibrate on supported devices</span>
              </label>

              <label className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.iqamaReminderEnabled}
                  onChange={(e) =>
                    onUpdateSettings({ iqamaReminderEnabled: e.target.checked })
                  }
                  className="w-4 h-4 accent-amber-400 rounded"
                />
                <span>Secondary Iqama notification</span>
              </label>

              <button
                type="button"
                onClick={onRequestNotifications}
                className="text-amber-300 hover:text-amber-200 font-medium underline underline-offset-4"
              >
                {notificationPermission === 'granted'
                  ? 'OS Notifications Enabled'
                  : 'Enable OS Notifications'}
              </button>
            </div>

            {/* Per-Prayer Iqama Offsets */}
            <div>
              <p className="text-xs font-medium text-slate-300 mb-3">
                Iqama Delay After Adhan (minutes)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {OBLIGATORY_PRAYERS.map((key: ObligatoryPrayerKey) => (
                  <div
                    key={key}
                    className="p-3 rounded-xl bg-slate-950/60 border border-white/[0.08]"
                  >
                    <label
                      htmlFor={`iqama-${key}`}
                      className="block text-xs text-slate-300 font-medium"
                    >
                      {PRAYER_METADATA[key].label}
                    </label>
                    <div className="mt-2 flex items-center gap-1.5">
                      <span className="text-xs text-slate-500">+</span>
                      <input
                        id={`iqama-${key}`}
                        type="number"
                        min={5}
                        max={45}
                        value={settings.iqamaOffsets[key]}
                        onChange={(e) => {
                          const val = Math.min(
                            45,
                            Math.max(5, Number(e.target.value) || 10)
                          );
                          onUpdateSettings({
                            iqamaOffsets: {
                              ...settings.iqamaOffsets,
                              [key]: val,
                            },
                          });
                        }}
                        className="w-full px-2 py-1 rounded-lg bg-slate-900 border border-white/10 font-mono-tabular text-xs text-slate-100 focus:outline-none focus:border-amber-400/50"
                      />
                      <span className="text-[11px] text-slate-400">m</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="border-t border-white/[0.08]" />

        {/* SECTION 3: Visual Aesthetics & Desktop Behavior */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          <div className="lg:col-span-4">
            <h2 className="text-base font-semibold text-slate-100">
              Backdrops & Desktop Behavior
            </h2>
            <p className="mt-1 text-sm text-slate-400 leading-relaxed">
              Adjust photography dimming for crisp legibility and configure native Tauri desktop window pinning and boot launch.
            </p>
          </div>

          <div className="lg:col-span-8 space-y-6">
            {/* Backdrop Gallery Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {BACKDROP_OPTIONS.map((bg) => {
                const selected = settings.backdropId === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => onUpdateSettings({ backdropId: bg.id })}
                    className={`group text-left rounded-xl overflow-hidden border transition-all ${
                      selected
                        ? 'border-amber-300 ring-1 ring-amber-300/40'
                        : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <div
                      className="h-20 w-full relative"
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
                        <div className="w-full h-full islamic-lattice" />
                      )}
                    </div>
                    <div className="p-2 bg-slate-950/90">
                      <p className="text-xs font-medium text-slate-100 truncate">
                        {bg.name}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">
                        {bg.location}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Scrim Dimness & Translucent Surface Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
                  <span>Photo Dimming Scrim</span>
                  <span className="font-mono-tabular text-slate-100">
                    {settings.backdropDimness}%
                  </span>
                </div>
                <input
                  type="range"
                  min={45}
                  max={90}
                  step={1}
                  value={settings.backdropDimness}
                  onChange={(e) =>
                    onUpdateSettings({
                      backdropDimness: Number(e.target.value),
                    })
                  }
                  className="w-full accent-amber-400"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-slate-300 mb-2">
                  <span>Widget Glass Opacity</span>
                  <span className="font-mono-tabular text-slate-100">
                    {settings.glassOpacity}%
                  </span>
                </div>
                <input
                  type="range"
                  min={55}
                  max={92}
                  step={1}
                  value={settings.glassOpacity}
                  onChange={(e) =>
                    onUpdateSettings({
                      glassOpacity: Number(e.target.value),
                    })
                  }
                  className="w-full accent-amber-400"
                />
              </div>
            </div>

            {/* Desktop Window Checkboxes */}
            <div className="space-y-3 pt-1">
              <p className="text-xs text-emerald-300/90">
                Desktop-Only Mode active: stays strictly on the desktop wallpaper behind all open apps (Windows WorkerW · macOS Desktop Level · Linux Desktop Hint).
              </p>
              <div className="flex flex-wrap items-center gap-6 text-xs text-slate-200">
                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.positionLocked}
                    onChange={(e) =>
                      onUpdateSettings({ positionLocked: e.target.checked })
                    }
                    className="w-4 h-4 accent-amber-400 rounded"
                  />
                  <span>Lock widget position on desktop</span>
                </label>

                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.autoStartOnBoot}
                    onChange={(e) =>
                      onUpdateSettings({ autoStartOnBoot: e.target.checked })
                    }
                    className="w-4 h-4 accent-amber-400 rounded"
                  />
                  <span>Launch automatically on OS boot (Tauri autostart)</span>
                </label>

                <label className="inline-flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.compactMode}
                    onChange={(e) =>
                      onUpdateSettings({ compactMode: e.target.checked })
                    }
                    className="w-4 h-4 accent-amber-400 rounded"
                  />
                  <span>Start in Desktop Widget layout</span>
                </label>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
