"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export type PreviewControl = {
  play: () => void;
  pause: () => void;
};

type Props = {
  src: string;
  video?: string;
  alt: string;
  className?: string;
  /**
   * When "parent", a wrapping link drives play/pause through the ref and the
   * preview stays out of the tab order (one tab stop per card). Otherwise the
   * preview is focusable and self-manages keyboard interaction.
   */
  control?: "parent" | "self";
};

type Mode = "video" | "gif" | "image";

function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean | undefined>(() => {
    if (typeof window === "undefined") return undefined;
    return window.matchMedia(query).matches;
  });
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);
  return matches ?? false;
}

const ProjectPreview = forwardRef<PreviewControl, Props>(
  ({ src, video, alt, className, control = "self" }, ref) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const imgRef = useRef<HTMLImageElement>(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [videoPlaying, setVideoPlaying] = useState(false);
    const [error, setError] = useState(false);
    const pointerOver = useRef(false);
    const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

    const mode: Mode = useMemo(() => {
      if (video) return "video";
      return src.toLowerCase().endsWith(".gif") ? "gif" : "image";
    }, [src, video]);

    // Leaving a preview pauses it. Videos rewind to the start (cheap to seek);
    // GIFs freeze where they are — remounting a GIF would re-download the asset
    // (similartists.gif is 54 MB), so we do not reset it on leave.
    const stop = useCallback(() => {
      setIsPlaying(false);
      setVideoPlaying(false);
      if (mode === "video") {
        const el = videoRef.current;
        if (el) {
          el.pause();
          el.currentTime = 0;
        }
      }
    }, [mode]);

    const play = useCallback(() => {
      if (reducedMotion || error) return;
      setIsPlaying(true);
    }, [reducedMotion, error]);

    const pause = useCallback(() => {
      pointerOver.current = false;
      stop();
    }, [stop]);

    useImperativeHandle(ref, () => ({ play, pause }), [play, pause]);

    useEffect(() => {
      const el = videoRef.current;
      if (!el) return;
      if (isPlaying) {
        el.play().catch(() => {
          // Play was blocked (e.g. no user activation); keep the poster.
          setIsPlaying(false);
        });
      } else {
        el.pause();
        el.currentTime = 0;
      }
    }, [isPlaying]);

    useEffect(() => {
      const el = imgRef.current;
      if (!el) return;
      el.style.animationPlayState = isPlaying ? "running" : "paused";
    }, [isPlaying]);

    const onPointerEnter = useCallback(() => {
      pointerOver.current = true;
      play();
    }, [play]);
    const onPointerLeave = useCallback(() => {
      pointerOver.current = false;
      pause();
    }, [pause]);
    const onTouchStart = useCallback(() => {
      pointerOver.current = true;
      play();
    }, [play]);
    const onTouchEnd = useCallback(() => {
      pointerOver.current = false;
      pause();
    }, [pause]);
    const onTouchCancel = onTouchEnd;

    const onFocus = useCallback(() => {
      play();
    }, [play]);
    const onBlur = useCallback(() => {
      pause();
    }, [pause]);

    // Pause when the card leaves the screen; resume only if the pointer is
    // still over it when it comes back.
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      const observer = new IntersectionObserver((entries) => {
        const [entry] = entries;
        if (!entry) return;
        if (!entry.isIntersecting) {
          pause();
        } else if (pointerOver.current) {
          play();
        }
      });
      observer.observe(el);
      return () => observer.disconnect();
    }, [play, pause]);

    // Pause when the tab is hidden; resume only if the pointer is still over it
    // when the tab becomes visible again.
    useEffect(() => {
      const onVisibilityChange = () => {
        if (document.hidden) {
          pause();
        } else if (pointerOver.current) {
          play();
        }
      };
      document.addEventListener("visibilitychange", onVisibilityChange);
      return () =>
        document.removeEventListener("visibilitychange", onVisibilityChange);
    }, [play, pause]);

    const isVideo = mode === "video";
    const isGif = mode === "gif";
    // The original local GIF is large. Use the video's first frame until
    // the project has a Storage cover or a local still image.
    const hasCover =
      !isVideo ||
      !(src.startsWith("/images/") && src.toLowerCase().endsWith(".gif"));

    return (
      <div
        ref={containerRef}
        aria-label={alt}
        className={cn("relative overflow-hidden rounded-2xl", className)}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchCancel}
        tabIndex={control === "parent" ? undefined : 0}
        onFocus={control === "parent" ? undefined : onFocus}
        onBlur={control === "parent" ? undefined : onBlur}
      >
        {isVideo && (
          <video
            ref={videoRef}
            src={video}
            muted
            playsInline
            disablePictureInPicture
            preload="metadata"
            onPlaying={() => setVideoPlaying(true)}
            onPause={() => setVideoPlaying(false)}
            onError={() => setError(true)}
            className={cn(
              "absolute inset-0 z-10 h-full w-full object-cover transition-transform duration-700 will-change-transform group-hover:scale-105",
              error || (hasCover && !(isPlaying && videoPlaying))
                ? "opacity-0"
                : "",
            )}
          />
        )}
        {hasCover && (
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
              "object-cover transition-transform duration-700 group-hover:scale-105",
              isGif && "will-change-transform",
            )}
          />
        )}
      </div>
    );
  },
);

ProjectPreview.displayName = "ProjectPreview";

export default ProjectPreview;
