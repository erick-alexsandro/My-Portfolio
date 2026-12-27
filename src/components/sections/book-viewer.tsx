"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type { Locale } from "@/i18n/config";
import { sampleCoverColor } from "@/lib/book/cover-color";
import {
  advanceBookHinges,
  bookHingesSettled,
  clamp,
  initialBookPose,
  restingBookHinges,
} from "@/lib/book/book-motion";
import styles from "./book-viewer.module.css";

const maxPitch = 85;
const closedHinges = restingBookHinges(initialBookPose);

export default function BookViewer({
  title,
  cover,
  locale,
}: {
  title: string;
  cover: string;
  locale: Locale;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const velocity = useRef({ x: 0, y: 0, time: 0 });
  const motionFrame = useRef<number | null>(null);
  const hingeFrame = useRef<number | null>(null);
  const hingeDrive = useRef(0);
  const hingeState = useRef(closedHinges);
  const poseRef = useRef(initialBookPose);
  const reducedMotion = useRef(false);
  const [phase, setPhase] = useState<"waiting" | "entering" | "ready">(
    "waiting",
  );
  const [pose, setPose] = useState(initialBookPose);
  const [hinges, setHinges] = useState(closedHinges);
  const [dragging, setDragging] = useState(false);
  const [coverFailed, setCoverFailed] = useState(false);
  const [sampleColor, setSampleColor] = useState(true);
  const [palette, setPalette] = useState<ReturnType<typeof sampleCoverColor>>();
  const portuguese = locale === "pt-br";
  const viewerLabel = portuguese
    ? `Visualização 3D de ${title}`
    : `3D view of ${title}`;
  const keyboardDescription = portuguese
    ? "Setas para girar, Home para restaurar."
    : "Arrow keys rotate, Home resets the view.";

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion.current = motion.matches;
    function start() {
      setPhase(motion.matches ? "ready" : "entering");
    }
    function onMotionChange() {
      reducedMotion.current = motion.matches;
      if (motion.matches) {
        if (motionFrame.current !== null)
          cancelAnimationFrame(motionFrame.current);
        motionFrame.current = null;
        if (hingeFrame.current !== null)
          cancelAnimationFrame(hingeFrame.current);
        hingeFrame.current = null;
        hingeDrive.current = 0;
        hingeState.current = restingBookHinges(poseRef.current);
        setHinges(hingeState.current);
        setPhase((current) => (current === "entering" ? "ready" : current));
      }
    }
    motion.addEventListener("change", onMotionChange);
    if (!("IntersectionObserver" in window)) {
      const frame = requestAnimationFrame(start);
      return () => {
        cancelAnimationFrame(frame);
        motion.removeEventListener("change", onMotionChange);
      };
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        start();
        observer.disconnect();
      },
      { threshold: 0.25 },
    );
    observer.observe(stage);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", onMotionChange);
    };
  }, []);

  const ready = phase === "ready";

  useEffect(() => {
    return () => {
      if (motionFrame.current !== null)
        cancelAnimationFrame(motionFrame.current);
      if (hingeFrame.current !== null) cancelAnimationFrame(hingeFrame.current);
    };
  }, []);

  function orbit(x: number, y: number, elapsed = 30) {
    const previous = poseRef.current;
    const next = {
      yaw: (previous.yaw + x) % 360,
      pitch: clamp(previous.pitch + y, -maxPitch, maxPitch),
    };
    poseRef.current = next;
    setPose(next);
    const rest = restingBookHinges(next);
    if (reducedMotion.current) {
      hingeState.current = rest;
      setHinges(rest);
      return;
    }

    // Movement changes the load on the hinge. Reversing the drag reverses the force.
    const pitchDelta = next.pitch - previous.pitch;
    hingeDrive.current = clamp(
      (x + pitchDelta * 0.65) / Math.max(8, elapsed) / 0.45,
      -1,
      1,
    );
    if (hingeFrame.current !== null) return;
    let last = performance.now();
    function animateHinges(now: number) {
      const seconds = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
      last = now;
      hingeDrive.current *= Math.exp(-seconds / 0.12);
      const target = restingBookHinges(poseRef.current);
      const nextHinges = advanceBookHinges(
        hingeState.current,
        target,
        hingeDrive.current,
        seconds,
      );
      const settled =
        Math.abs(hingeDrive.current) < 0.005 &&
        bookHingesSettled(nextHinges, target);
      hingeState.current = settled ? target : nextHinges;
      setHinges(hingeState.current);
      hingeFrame.current = settled
        ? null
        : requestAnimationFrame(animateHinges);
    }
    hingeFrame.current = requestAnimationFrame(animateHinges);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!ready || event.button !== 0 || drag.current) return;
    stopMomentum();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    velocity.current = { x: 0, y: 0, time: event.timeStamp };
    setDragging(true);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const previous = drag.current;
    if (!previous || previous.id !== event.pointerId) return;
    const next = { x: event.clientX, y: event.clientY };
    const x = (next.x - previous.x) * 0.55;
    const y = -(next.y - previous.y) * 0.55;
    const elapsed = Math.max(8, event.timeStamp - velocity.current.time);
    orbit(x, y, elapsed);
    velocity.current = {
      x: clamp(x / elapsed, -0.55, 0.55),
      y: clamp(y / elapsed, -0.55, 0.55),
      time: event.timeStamp,
    };
    drag.current = { id: event.pointerId, ...next };
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (
      event.type !== "pointerup" ||
      reducedMotion.current ||
      event.timeStamp - velocity.current.time > 90
    )
      return;
    let { x, y } = velocity.current;
    let last = performance.now();
    function coast(now: number) {
      const elapsed = Math.min(32, now - last);
      last = now;
      const decay = Math.pow(0.84, elapsed / 16.7);
      x *= decay;
      y *= decay;
      orbit(x * elapsed, y * elapsed, elapsed);
      motionFrame.current =
        Math.hypot(x, y) > 0.01 ? requestAnimationFrame(coast) : null;
    }
    motionFrame.current = requestAnimationFrame(coast);
  }

  function stopMomentum() {
    if (motionFrame.current !== null) cancelAnimationFrame(motionFrame.current);
    motionFrame.current = null;
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!ready) return;
    stopMomentum();
    switch (event.key) {
      case "ArrowLeft":
        orbit(-15, 0);
        break;
      case "ArrowRight":
        orbit(15, 0);
        break;
      case "ArrowUp":
        orbit(0, 15);
        break;
      case "ArrowDown":
        orbit(0, -15);
        break;
      case "Home":
        if (hingeFrame.current !== null)
          cancelAnimationFrame(hingeFrame.current);
        hingeFrame.current = null;
        hingeDrive.current = 0;
        poseRef.current = initialBookPose;
        hingeState.current = closedHinges;
        setPose(initialBookPose);
        setHinges(closedHinges);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  return (
    <div className={styles.viewer}>
      <div
        ref={stageRef}
        className={styles.stage}
        role="group"
        aria-label={viewerLabel}
        aria-describedby="book-keyboard-description"
        tabIndex={ready ? 0 : -1}
        data-book-state={phase}
        data-dragging={dragging}
        data-lenis-prevent-touch
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
        onKeyDown={onKeyDown}
      >
        <div className={styles.camera} aria-hidden="true">
          <div
            className={styles.book}
            data-book-model
            data-entrance={phase === "entering"}
            style={
              {
                "--book-yaw": `${pose.yaw}deg`,
                "--book-pitch": `${pose.pitch}deg`,
                "--book-opening": `${hinges.cover.angle}deg`,
                "--upper-page-angle": `${hinges.upper.angle}deg`,
                "--lower-page-angle": `${hinges.lower.angle}deg`,
                "--book-color": palette?.color,
                "--book-ink": palette?.ink,
              } as CSSProperties
            }
            onAnimationEnd={() => setPhase("ready")}
          >
            <div
              className={`${styles.face} ${styles.backCover}`}
              data-book-back-cover
            />
            <div className={`${styles.face} ${styles.spine}`}>
              <span>{title}</span>
            </div>
            <PageBlock position="lower" />
            <PageBlock position="upper" />
            <div className={styles.frontHinge}>
              <div className={`${styles.face} ${styles.insideCover}`} />
              <div className={`${styles.face} ${styles.front}`}>
                {coverFailed ? (
                  <span>{title}</span>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- Public Supabase cover, requested only when the viewer mounts.
                  <img
                    key={sampleColor ? "sample" : "fallback"}
                    src={cover}
                    alt=""
                    draggable={false}
                    crossOrigin={sampleColor ? "anonymous" : undefined}
                    onLoad={(event) => {
                      if (sampleColor)
                        setPalette(sampleCoverColor(event.currentTarget));
                    }}
                    onError={() => {
                      if (sampleColor) setSampleColor(false);
                      else setCoverFailed(true);
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <span id="book-keyboard-description" hidden>
        {keyboardDescription}
      </span>
    </div>
  );
}

function PageBlock({ position }: { position: "lower" | "upper" }) {
  return (
    <div
      className={`${styles.pageBlock} ${position === "lower" ? styles.lowerPages : styles.upperPages}`}
    >
      <div className={`${styles.face} ${styles.leafFront}`} />
      <div className={`${styles.face} ${styles.leafBack}`} />
      <div className={`${styles.face} ${styles.leafEdge}`} />
      <div className={`${styles.face} ${styles.leafSpine}`} />
      <div className={`${styles.face} ${styles.leafTop}`} />
      <div className={`${styles.face} ${styles.leafBottom}`} />
    </div>
  );
}
