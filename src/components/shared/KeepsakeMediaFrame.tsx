import React, { useEffect, useId, useRef, useState } from 'react';
import { Film, Heart, Image as ImageIcon, RotateCw } from 'lucide-react';
import { useAudioCoordinator } from '../../audio/AudioContext';
import { GENERATED_ARTWORK, type MediaAsset } from '../../content/birthdayContent';

const VIDEO_EXT_PATTERN = /\.(mp4|webm|mov|m4v|ogv|ogg)(\?.*)?$/i;

export function isVideoMedia(asset: MediaAsset): boolean {
  if (asset.mediaType === 'video') return true;
  if (asset.mediaType === 'image') return false;
  const trimmed = asset.src.trim();
  if (!trimmed) return false;
  return VIDEO_EXT_PATTERN.test(trimmed) || trimmed.startsWith('data:video/');
}

function getLocalWebmCompanion(mp4Src: string): string | null {
  if (mp4Src.startsWith('/assets/aistudio/') && /\.mp4(\?.*)?$/i.test(mp4Src)) {
    return mp4Src.replace(/\.mp4(\?.*)?$/i, '.webm$1');
  }
  return null;
}

export function KeepsakeMediaFrame({
  asset,
  className = '',
  circular = false,
  fit = 'contain',
}: {
  asset: MediaAsset;
  className?: string;
  circular?: boolean;
  fit?: 'contain' | 'cover';
}) {
  const trimmedSrc = asset.src.trim();
  const isVideo = Boolean(trimmedSrc) && isVideoMedia(asset);
  const webmFallback = isVideo ? getLocalWebmCompanion(trimmedSrc) : null;

  const [failed, setFailed] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaId = useId();
  const { notifyExternalMediaPlay, notifyExternalMediaStop } = useAudioCoordinator();

  // Reset failure state cleanly whenever source changes
  useEffect(() => {
    setFailed(false);
    setRetryCount(0);
  }, [trimmedSrc]);

  // Enforce 100% full original volume and pause cleanly if another video or voice note begins
  useEffect(() => {
    if (!isVideo || failed) return;
    const videoEl = videoRef.current;
    if (videoEl) {
      videoEl.muted = false;
      videoEl.volume = 1;
    }

    const handlePauseOther = (ev: Event) => {
      const customEv = ev as CustomEvent<{ mediaId: string | null }>;
      if (customEv.detail?.mediaId !== mediaId && videoRef.current && !videoRef.current.paused) {
        videoRef.current.pause();
      }
    };

    window.addEventListener('khushi:pause-other-videos', handlePauseOther);
    return () => {
      window.removeEventListener('khushi:pause-other-videos', handlePauseOther);
      notifyExternalMediaStop(mediaId);
    };
  }, [failed, isVideo, mediaId, notifyExternalMediaStop, retryCount]);

  // Empty placeholder ONLY when no media file has been configured yet
  if (!trimmedSrc) {
    return (
      <div
        className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#F7E8F6] via-[#FFF6EC] to-[#E8DEF8] p-5 text-center ${
          circular ? 'rounded-full' : 'rounded-2xl'
        } ${className}`}
      >
        <img
          src={GENERATED_ARTWORK.teddyKeepsake}
          alt="Illustrated keepsake placeholder"
          referrerPolicy="no-referrer"
          className="mb-2 h-24 w-24 rounded-full object-cover shadow-md ring-2 ring-white/80"
        />
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5E4775]">
          <ImageIcon className="h-3.5 w-3.5" />
          <Film className="h-3.5 w-3.5" />
          <span>{asset.title || asset.caption}</span>
        </div>
        <p className="mt-1 max-w-[230px] text-[11px] leading-snug text-[#6F5A85]/85">
          {asset.subtitle || asset.caption}
        </p>
        <Heart className="mt-2 h-3.5 w-3.5 text-rose-400" />
      </div>
    );
  }

  // Transient error state for configured media
  if (failed) {
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative flex h-full w-full flex-col items-center justify-center gap-2.5 overflow-hidden bg-[#191426] p-4 text-center text-amber-50 ${
          circular ? 'rounded-full' : 'rounded-2xl'
        } ${className}`}
      >
        <p className="text-xs font-medium text-amber-100/90">
          {asset.title || asset.caption}
        </p>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setFailed(false);
            setRetryCount((c) => c + 1);
          }}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-amber-200 px-3.5 py-1.5 text-xs font-semibold text-[#1B1530] hover:bg-amber-100 cursor-pointer"
        >
          <RotateCw className="h-3.5 w-3.5" />
          <span>Tap to reload media</span>
        </button>
      </div>
    );
  }

  if (isVideo) {
    const objectFitClass = fit === 'cover' ? 'object-cover' : 'object-contain';
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[#120F1D] ${
          circular ? 'rounded-full' : 'rounded-2xl'
        } ${className}`}
      >
        <video
          key={`${trimmedSrc}-${retryCount}`}
          ref={videoRef}
          poster={asset.poster}
          controls
          playsInline
          preload="auto"
          loop={circular}
          style={{ transform: 'translateZ(0)' }}
          onLoadedMetadata={(e) => {
            e.currentTarget.muted = false;
            e.currentTarget.volume = 1;
          }}
          onPlay={(e) => {
            e.currentTarget.muted = false;
            e.currentTarget.volume = 1;
            notifyExternalMediaPlay(mediaId);
          }}
          onPause={() => notifyExternalMediaStop(mediaId)}
          onEnded={() => notifyExternalMediaStop(mediaId)}
          className={`h-full w-full ${objectFitClass}`}
        >
          <source
            src={trimmedSrc}
            type="video/mp4"
            onError={
              !webmFallback
                ? () => {
                    notifyExternalMediaStop(mediaId);
                    setFailed(true);
                  }
                : undefined
            }
          />
          {webmFallback && (
            <source
              src={webmFallback}
              type="video/webm"
              onError={() => {
                notifyExternalMediaStop(mediaId);
                setFailed(true);
              }}
            />
          )}
        </video>
      </div>
    );
  }

  return (
    <div
      className={`group relative flex h-full w-full items-center justify-center overflow-hidden bg-[#1B1424]/8 ${
        circular ? 'rounded-full' : 'rounded-2xl'
      } ${className}`}
    >
      <img
        key={`${trimmedSrc}-${retryCount}`}
        src={trimmedSrc}
        alt={asset.alt}
        loading="eager"
        decoding="async"
        onError={() => setFailed(true)}
        className={`h-full w-full ${fit === 'cover' ? 'object-cover' : 'object-contain'}`}
      />
    </div>
  );
}

/**
 * Alias kept so any existing KeepsakeVideoFrame usage automatically
 * supports both photos and videos cleanly.
 */
export function KeepsakeVideoFrame({
  asset,
  className = '',
}: {
  asset: MediaAsset;
  className?: string;
}) {
  return <KeepsakeMediaFrame asset={asset} className={className} />;
}
