"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type PointerEvent,
} from "react";
import Image from "next/image";
import {
  Maximize,
  Minimize,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./video-player.module.css";

export type VideoPlayerHandle = {
  play: () => void;
  pause: () => void;
};

export type VideoPlayerLabels = {
  play: string;
  pause: string;
  mute: string;
  unmute: string;
  seek: string;
  enterFullscreen: string;
  exitFullscreen: string;
};

const defaultLabels: VideoPlayerLabels = {
  play: "Play",
  pause: "Pause",
  mute: "Mute",
  unmute: "Unmute",
  seek: "Seek",
  enterFullscreen: "Enter fullscreen",
  exitFullscreen: "Exit fullscreen",
};

type Props = {
  src: string;
  video?: string;
  alt: string;
  className?: string;
  /**
   * "preview" is hover-driven and shows only non-interactive playback chrome.
   * "detail" starts muted when visible, with play/pause, mute, seek, and fullscreen.
   */
  variant?: "preview" | "detail";
  /**
   * In preview mode, "parent" lets a wrapping link drive play/pause through
   * the ref and keeps the preview out of the tab order (one tab stop per card).
   * "self" makes the preview focusable and manages its own focus playback.
   */
  control?: "parent" | "self";
  labels?: Partial<VideoPlayerLabels>;
};

type Mode = "video" | "gif" | "image";

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}

const VideoPlayer = forwardRef<VideoPlayerHandle, Props>(function VideoPlayer(
  {
    src,
    video,
    alt,
    className,
    variant = "preview",
    control = "self",
    labels: labelOverrides,
  },
  ref,
) {
  const labels = useMemo(
    () => ({ ...defaultLabels, ...labelOverrides }),
    [labelOverrides],
  );
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Synced playback position, used only for the visual progress bar.
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [muted, setMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  // "Engaged" tracks pointer/focus/touch intent; "visible" tracks viewport.
  // They are separate so an offscreen or hidden-tab pause never clears intent.
  const engagedRef = useRef(false);
  const visibleRef = useRef(variant === "preview");
  const detailAutoplaySource = useRef<string | undefined>(undefined);
  const reducedMotion = usePrefersReducedMotion();

  const isPreview = variant === "preview";
  const mode: Mode = useMemo(() => {
    if (video) return "video";
    return src.toLowerCase().endsWith(".gif") ? "gif" : "image";
  }, [src, video]);
  const isVideo = mode === "video";
  const isGif = mode === "gif";

  // The original local GIF is enormous; use the video's first frame instead
  // until the project has a Storage cover or another still image.
  const hasCover =
    !isVideo ||
    !(src.startsWith("/images/") && src.toLowerCase().endsWith(".gif"));

  useEffect(() => {
    const el = videoRef.current;
    if (el) el.muted = muted;
  }, [muted]);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const scheduleHideControls = useCallback(() => {
    clearHideTimer();
    hideTimerRef.current = setTimeout(() => {
      hideTimerRef.current = null;
      // Keep controls visible while keyboard focus is inside the player,
      // but let them hide after a mouse/touch click that merely leaves focus.
      const active = document.activeElement;
      if (
        containerRef.current &&
        active instanceof HTMLElement &&
        containerRef.current.contains(active)
      ) {
        let keyboardFocused = false;
        try {
          keyboardFocused = active.matches(":focus-visible");
        } catch {
          keyboardFocused = false;
        }
        if (keyboardFocused) return;
      }
      setControlsVisible(false);
    }, 5000);
  }, [clearHideTimer]);

  const showControls = useCallback(() => {
    if (isPreview || !isVideo) return;
    setControlsVisible(true);
    scheduleHideControls();
  }, [isPreview, isVideo, scheduleHideControls]);

  useEffect(() => {
    if (isPreview || !isVideo) return;
    scheduleHideControls();
    return clearHideTimer;
  }, [clearHideTimer, isPreview, isVideo, scheduleHideControls]);

  const handleControlsBlur = useCallback(() => {
    if (isPreview || !isVideo) return;
    scheduleHideControls();
  }, [isPreview, isVideo, scheduleHideControls]);

  const pausePlayback = useCallback(() => {
    const el = videoRef.current;
    if (el && !el.paused) {
      // Pause in place: never reset currentTime so preview resumes where it
      // stopped, both on re-hover and after an offscreen/tab-hidden pause.
      el.pause();
    }
    setIsPlaying(false);
  }, []);

  const startPlayback = useCallback(() => {
    if (isPreview) {
      if (reducedMotion || !engagedRef.current || !visibleRef.current) return;
      if (typeof document !== "undefined" && document.hidden) return;
    }

    if (mode === "gif") {
      if (isPreview && reducedMotion) return;
      setIsPlaying(true);
      return;
    }

    if (mode !== "video" || videoError) return;
    const el = videoRef.current;
    if (!el) return;

    const result = el.play();
    if (result) {
      // Playback can be blocked by autoplay policies or interrupted by a
      // quick pause. Keep the UI truthful instead of showing "playing".
      result.catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        setIsPlaying(false);
      });
    }
  }, [isPreview, mode, reducedMotion, videoError]);

  const startDetailAutoplay = useCallback(() => {
    if (
      isPreview ||
      !video ||
      videoError ||
      reducedMotion ||
      !visibleRef.current ||
      document.hidden ||
      detailAutoplaySource.current === video
    )
      return;
    detailAutoplaySource.current = video;
    if (videoRef.current) videoRef.current.muted = true;
    setMuted(true);
    startPlayback();
  }, [isPreview, reducedMotion, startPlayback, video, videoError]);

  const togglePlay = useCallback(() => {
    if (mode !== "video" || videoError) return;
    const el = videoRef.current;
    if (!el) return;
    if (!isPreview) detailAutoplaySource.current = video;

    if (el.paused || el.ended) {
      startPlayback();
    } else {
      pausePlayback();
    }
  }, [isPreview, mode, pausePlayback, startPlayback, video, videoError]);

  const handleFocusIntent = useCallback(() => {
    engagedRef.current = true;
    startPlayback();
  }, [startPlayback]);

  const handleBlurIntent = useCallback(() => {
    engagedRef.current = false;
    pausePlayback();
  }, [pausePlayback]);

  const play = useCallback(() => {
    engagedRef.current = true;
    startPlayback();
  }, [startPlayback]);

  const pause = useCallback(() => {
    engagedRef.current = false;
    pausePlayback();
  }, [pausePlayback]);

  useImperativeHandle(ref, () => ({ play, pause }), [play, pause]);

  const handlePointerEnter = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (!isPreview || event.pointerType === "touch") return;
      engagedRef.current = true;
      startPlayback();
    },
    [isPreview, startPlayback],
  );

  const handlePointerLeave = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (!isPreview || event.pointerType === "touch") return;
      engagedRef.current = false;
      pausePlayback();
    },
    [isPreview, pausePlayback],
  );

  const handleTouchStart = useCallback(() => {
    if (!isPreview) return;
    engagedRef.current = true;
    startPlayback();
  }, [isPreview, startPlayback]);

  const handleTouchEnd = useCallback(() => {
    if (!isPreview) return;
    engagedRef.current = false;
    pausePlayback();
  }, [isPreview, pausePlayback]);

  // Pause offscreen. A detail gets one autoplay attempt on first visibility;
  // previews resume when they return with active hover or focus intent.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      visibleRef.current = entry.isIntersecting;
      if (!entry.isIntersecting) {
        pausePlayback();
      } else if (isPreview && engagedRef.current) {
        startPlayback();
      } else if (!isPreview) {
        startDetailAutoplay();
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, [isPreview, pausePlayback, startDetailAutoplay, startPlayback]);

  // Pause in background tabs; previews resume on return if still engaged.
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden) {
        pausePlayback();
      } else if (isPreview && engagedRef.current) {
        startPlayback();
      } else if (!isPreview) {
        startDetailAutoplay();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [isPreview, pausePlayback, startDetailAutoplay, startPlayback]);

  useEffect(() => {
    const onChange = () => {
      setIsFullscreen(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const handleTimeUpdate = useCallback(() => {
    if (isPreview) return;
    const el = videoRef.current;
    if (!el) return;
    const duration = el.duration;
    setProgress(
      Number.isFinite(duration) && duration > 0
        ? (el.currentTime / duration) * 100
        : 0,
    );
  }, [isPreview]);

  const handleLoadedMetadata = useCallback(() => {
    handleTimeUpdate();
  }, [handleTimeUpdate]);

  const handleSeek = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const next = Number(event.target.value);
    setProgress(next);
    const el = videoRef.current;
    if (!el || !Number.isFinite(el.duration) || el.duration <= 0) return;
    el.currentTime = (next / 100) * el.duration;
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((current) => !current);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;

    if (document.fullscreenElement === el) {
      const result = document.exitFullscreen?.();
      if (result) result.catch(() => {});
      return;
    }

    const request = el.requestFullscreen?.();
    if (request) request.catch(() => {});
  }, []);

  const handleContainerClick = useCallback(() => {
    if (isPreview) return;
    togglePlay();
  }, [isPreview, togglePlay]);

  const focusProps =
    isPreview && control === "self"
      ? {
          tabIndex: 0,
          onFocus: handleFocusIntent,
          onBlur: handleBlurIntent,
        }
      : {};

  // Homepage previews use the project image as a thumbnail while paused and
  // the video's first frame only when no usable cover exists. Detail pages
  // never show the thumbnail when the project has a video.
  const showCoverImage = !isVideo || (isPreview && hasCover);
  const videoVisible = !videoError && (!isPreview || isPlaying || !hasCover);
  const showDetailControls =
    !isPreview && isVideo && !videoError && controlsVisible;

  return (
    <div
      ref={containerRef}
      aria-label={alt}
      role={!isPreview ? "group" : undefined}
      tabIndex={!isPreview && isVideo && !videoError ? 0 : undefined}
      className={cn(
        "relative overflow-hidden rounded-2xl",
        isPreview && "group",
        !isPreview && isVideo && !videoError && "cursor-pointer",
        isFullscreen && "rounded-none bg-black",
        className,
      )}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerMove={showControls}
      onPointerDown={showControls}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onFocusCapture={showControls}
      onBlurCapture={handleControlsBlur}
      onKeyDownCapture={showControls}
      onClick={handleContainerClick}
      {...focusProps}
    >
      {isVideo && (
        <video
          ref={videoRef}
          src={video}
          muted={muted}
          playsInline
          disablePictureInPicture
          preload="metadata"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onPlaying={() => setIsPlaying(true)}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={() => {
            setIsPlaying(false);
            setProgress(100);
          }}
          onError={() => {
            setVideoError(true);
            setIsPlaying(false);
          }}
          className={cn(
            styles.media,
            "absolute inset-0 z-10 h-full w-full object-cover",
            isPreview && "will-change-transform group-hover:scale-105",
            videoVisible ? "opacity-100" : "opacity-0",
          )}
        />
      )}

      {showCoverImage && (
        <Image
          ref={isGif ? imgRef : undefined}
          src={src}
          alt={alt}
          fill
          unoptimized
          style={{
            animationPlayState: isGif
              ? isPlaying
                ? "running"
                : "paused"
              : undefined,
          }}
          className={cn(
            styles.media,
            "object-cover",
            isPreview && "group-hover:scale-105",
            isPreview && isGif && "will-change-transform",
          )}
        />
      )}

      {showDetailControls && (
        <div
          className="absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/70 via-black/20 to-transparent px-4 pt-12 pb-3 text-white"
          onClick={(event) => event.stopPropagation()}
        >
          <div className={styles.seekWrap}>
            <div
              aria-hidden="true"
              className="h-[3px] w-full overflow-hidden rounded-full bg-white/35"
            >
              <div
                className="h-full rounded-full bg-white"
                style={{ width: `${progress}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={0.1}
              value={progress}
              onChange={handleSeek}
              aria-label={labels.seek}
              className={styles.seek}
            />
          </div>
          <div className="mt-2 grid grid-cols-3 items-center">
            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? labels.unmute : labels.mute}
              className="inline-grid size-9 cursor-pointer place-items-center justify-self-start rounded-full transition-colors hover:bg-white/15 focus-visible:bg-white/15"
            >
              {muted ? (
                <VolumeX
                  aria-hidden="true"
                  className="size-4"
                  strokeWidth={2}
                />
              ) : (
                <Volume2
                  aria-hidden="true"
                  className="size-4"
                  strokeWidth={2}
                />
              )}
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? labels.pause : labels.play}
              className="inline-grid size-9 cursor-pointer place-items-center justify-self-center rounded-full transition-colors hover:bg-white/15 focus-visible:bg-white/15"
            >
              {isPlaying ? (
                <Pause
                  aria-hidden="true"
                  className="size-4"
                  strokeWidth={2}
                  fill="currentColor"
                />
              ) : (
                <Play
                  aria-hidden="true"
                  className="size-4"
                  strokeWidth={2}
                  fill="currentColor"
                />
              )}
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={
                isFullscreen ? labels.exitFullscreen : labels.enterFullscreen
              }
              className="inline-grid size-9 cursor-pointer place-items-center justify-self-end rounded-full transition-colors hover:bg-white/15 focus-visible:bg-white/15"
            >
              {isFullscreen ? (
                <Minimize
                  aria-hidden="true"
                  className="size-4"
                  strokeWidth={2}
                />
              ) : (
                <Maximize
                  aria-hidden="true"
                  className="size-4"
                  strokeWidth={2}
                />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

VideoPlayer.displayName = "VideoPlayer";

export default VideoPlayer;
