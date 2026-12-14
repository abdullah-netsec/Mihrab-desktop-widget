import { IQAMA_VOICE_OPTIONS, MUADHIN_OPTIONS } from '../data/cities';
import { IqamaVoiceId, MuadhinProfileId } from '../types/prayer';

let activeHtmlAudio: HTMLAudioElement | null = null;

export function stopAdhanAudio(): void {
  if (activeHtmlAudio) {
    try {
      activeHtmlAudio.pause();
      activeHtmlAudio.currentTime = 0;
      activeHtmlAudio.src = '';
    } catch {
      // ignore cleanup errors
    }
    activeHtmlAudio = null;
  }
}

function playAudioFile(options: {
  url: string;
  volume: number;
  muted: boolean;
  vibrate: boolean;
  vibratePattern: number[];
  onEnded?: () => void;
  onError?: (message: string) => void;
}): boolean {
  if (
    options.vibrate &&
    typeof navigator !== 'undefined' &&
    'vibrate' in navigator
  ) {
    try {
      navigator.vibrate(options.vibratePattern);
    } catch {
      // Vibration unsupported
    }
  }

  if (options.muted) {
    options.onEnded?.();
    return false;
  }

  stopAdhanAudio();

  const audio = new Audio(options.url);
  audio.preload = 'auto';
  audio.volume = Math.max(0, Math.min(1, options.volume));

  audio.onended = () => {
    if (activeHtmlAudio === audio) {
      activeHtmlAudio = null;
    }
    options.onEnded?.();
  };

  audio.onerror = () => {
    if (activeHtmlAudio === audio) {
      activeHtmlAudio = null;
    }
    options.onEnded?.();
    options.onError?.('Could not play the audio recording.');
  };

  activeHtmlAudio = audio;
  const playPromise = audio.play();
  if (playPromise !== undefined) {
    playPromise.catch((err: unknown) => {
      if (activeHtmlAudio === audio) {
        activeHtmlAudio = null;
      }
      options.onEnded?.();
      const isBlocked =
        err instanceof Error &&
        (err.name === 'NotAllowedError' || err.message.includes('interact'));
      options.onError?.(
        isBlocked
          ? 'Browser paused autoplay — click Play Audio to hear the recitation.'
          : 'Audio playback was interrupted.'
      );
    });
  }

  return true;
}

export function playAdhanAudio(options: {
  profile: MuadhinProfileId;
  volume: number;
  muted: boolean;
  vibrate: boolean;
  customAudioDataUrl?: string | null;
  onEnded?: () => void;
  onError?: (message: string) => void;
}): boolean {
  let url = '/audio/adhan-makkah.mp3';

  if (options.profile === 'custom' && options.customAudioDataUrl) {
    url = options.customAudioDataUrl;
  } else {
    const match = MUADHIN_OPTIONS.find((m) => m.id === options.profile);
    if (match?.audioUrl) {
      url = match.audioUrl;
    }
  }

  return playAudioFile({
    url,
    volume: options.volume,
    muted: options.muted,
    vibrate: options.vibrate,
    vibratePattern: [200, 120, 200, 120, 280],
    onEnded: options.onEnded,
    onError: options.onError,
  });
}

export function playIqamaAlertAudio(options: {
  iqamaVoice: IqamaVoiceId;
  volume: number;
  muted: boolean;
  vibrate: boolean;
  onEnded?: () => void;
  onError?: (message: string) => void;
}): boolean {
  const match =
    IQAMA_VOICE_OPTIONS.find((v) => v.id === options.iqamaVoice) ??
    IQAMA_VOICE_OPTIONS[0];

  return playAudioFile({
    url: match.audioUrl,
    volume: options.volume,
    muted: options.muted,
    vibrate: options.vibrate,
    vibratePattern: [150, 90, 150],
    onEnded: options.onEnded,
    onError: options.onError,
  });
}

export function isTauriRuntime(): boolean {
  return (
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__
    )
  );
}

export async function requestNotificationPermission(): Promise<
  NotificationPermission | 'unsupported'
> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function sendDesktopNotification(title: string, body: string): void {
  if (typeof window === 'undefined') return;
  if ('Notification' in window && Notification.permission === 'granted') {
    try {
      new Notification(title, {
        body,
        silent: false,
      });
    } catch {
      // Fallback handled by in-app alert banner
    }
  }
}

export async function syncTauriDesktopLock(positionLocked: boolean): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    const tauri = (
      window as unknown as {
        __TAURI__?: {
          core?: {
            invoke?: (cmd: string, args?: Record<string, unknown>) => Promise<unknown>;
          };
        };
      }
    ).__TAURI__;
    await tauri?.core?.invoke?.('set_position_locked', { locked: positionLocked });
  } catch {
    // Running outside desktop host
  }
}

export async function syncTauriTrayTitle(title: string): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    const tauri = (
      window as unknown as {
        __TAURI__?: {
          core?: {
            invoke?: (cmd: string, args?: Record<string, unknown>) => Promise<unknown>;
          };
        };
      }
    ).__TAURI__;
    await tauri?.core?.invoke?.('update_tray_title', { text: title });
  } catch {
    // Running outside desktop host
  }
}
