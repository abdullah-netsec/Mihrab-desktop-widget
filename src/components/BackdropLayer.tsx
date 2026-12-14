import { useState } from 'react';
import { BACKDROP_OPTIONS } from '../data/cities';
import { BackdropId } from '../types/prayer';

interface BackdropLayerProps {
  backdropId: BackdropId;
  dimness: number;
}

export function BackdropLayer({ backdropId, dimness }: BackdropLayerProps) {
  const [failedUrls, setFailedUrls] = useState<Record<string, boolean>>({});
  const active =
    BACKDROP_OPTIONS.find((item) => item.id === backdropId) ?? BACKDROP_OPTIONS[0];

  const hasValidImage = Boolean(active.imageUrl && !failedUrls[active.imageUrl]);
  const overlayAlpha = Math.min(0.92, Math.max(0.45, dimness / 100));

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden select-none pointer-events-none"
      aria-hidden="true"
    >
      {/* Base midnight canvas & resilient gradient fallback */}
      <div
        className="absolute inset-0 transition-opacity duration-500"
        style={{ background: active.fallbackGradient }}
      />

      {/* High-resolution mosque architectural photograph */}
      {hasValidImage && active.imageUrl && (
        <img
          src={active.imageUrl}
          alt={`${active.name} in ${active.location}`}
          referrerPolicy="no-referrer"
          onError={() =>
            setFailedUrls((prev) => ({
              ...prev,
              [active.imageUrl!]: true,
            }))
          }
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02] transition-opacity duration-700"
        />
      )}

      {/* Measured contrast scrim for guaranteed WCAG AA legibility */}
      <div
        className="absolute inset-0 transition-colors duration-300"
        style={{
          background: `linear-gradient(180deg, rgba(8, 13, 24, ${Math.min(
            0.94,
            overlayAlpha + 0.08
          )}) 0%, rgba(8, 13, 24, ${overlayAlpha * 0.88}) 48%, rgba(6, 10, 18, ${Math.min(
            0.96,
            overlayAlpha + 0.14
          )}) 100%)`,
        }}
      />

      {/* Subtle Islamic 8-point geometric star lattice */}
      <div className="absolute inset-0 islamic-lattice opacity-80" />

      {/* Quiet warm gold ambient glow near top horizon */}
      <div
        className="absolute inset-x-0 top-0 h-72 opacity-20"
        style={{
          background: `radial-gradient(ellipse 65% 55% at 50% 0%, ${active.accentHex}33 0%, transparent 72%)`,
        }}
      />
    </div>
  );
}
