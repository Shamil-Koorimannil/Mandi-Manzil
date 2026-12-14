"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Full-screen intro sequence shown over the landing page.
 *
 * Forward (scrolling down):
 *   start -> loop (repeats until the user scrolls) -> end -> page revealed
 * Backward (scrolling up):
 *   page at top -> end reversed -> loop
 *   loop -> start reversed -> idle (held on the opening frame)
 *
 * Browsers cannot play video backwards smoothly, so the reverse clips are
 * pre-rendered files (intro-*-reverse.mp4).
 */
type Phase =
  | "start" // first clip, forward
  | "loop" // loop clip, waiting for a scroll
  | "end" // last clip, forward
  | "leaving" // overlay fading out
  | "done" // overlay hidden, landing page in use
  | "endRev" // last clip reversed, back into the loop
  | "startRev" // first clip reversed, back to the opening
  | "idle"; // held on the opening frame, waiting for a scroll down

type Clip = "start" | "loop" | "end" | "endRev" | "startRev";
type Direction = "down" | "up";

const SOURCES: Record<Clip, string> = {
  start: "/videos/intro-start.mp4",
  loop: "/videos/intro-loop.mp4",
  end: "/videos/intro-end.mp4",
  endRev: "/videos/intro-end-reverse.mp4",
  startRev: "/videos/intro-start-reverse.mp4",
};

const CLIP_FOR_PHASE: Record<Phase, Clip | null> = {
  start: "start",
  loop: "loop",
  end: "end",
  leaving: "end",
  done: null,
  endRev: "endRev",
  startRev: "startRev",
  idle: "startRev",
};

const DOWN_KEYS = new Set(["ArrowDown", "PageDown", " ", "Spacebar", "End", "Enter"]);
const UP_KEYS = new Set(["ArrowUp", "PageUp", "Home"]);
const FADE_MS = 700;
/** How long the page must sit at the very top before an upward scroll reopens the intro. */
const TOP_DWELL_MS = 250;
const SWIPE_PX = 30;

export function IntroVideo() {
  const [phase, setPhase] = useState<Phase>("start");
  const phaseRef = useRef<Phase>("start");
  const pending = useRef<Direction | null>(null);
  const atTopSince = useRef<number | null>(null);
  const leaveTimer = useRef<number | undefined>(undefined);
  /** Clip kept on screen while the overlay fades out (e.g. after "Skip intro"). */
  const leavingClip = useRef<Clip>("end");

  const videos = useRef<Partial<Record<Clip, HTMLVideoElement | null>>>({});

  const go = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const play = useCallback((clip: Clip, loop = false) => {
    const video = videos.current[clip];
    if (!video) return;
    video.loop = loop;
    video.currentTime = 0;
    video.play().catch(() => {
      /* autoplay blocked: the current frame stays visible, scroll still advances */
    });
  }, []);

  const toPhase = useCallback(
    (next: Phase) => {
      go(next);
      const clip = CLIP_FOR_PHASE[next];
      if (next === "loop") play("loop", true);
      else if (clip && next !== "idle" && next !== "leaving") play(clip);
    },
    [go, play],
  );

  const finish = useCallback(() => {
    pending.current = null;
    leavingClip.current = CLIP_FOR_PHASE[phaseRef.current] ?? "end";
    go("leaving");
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = window.setTimeout(() => {
      atTopSince.current = window.scrollY <= 0 ? performance.now() : null;
      go("done");
    }, FADE_MS);
  }, [go]);

  // Scroll intent from the wheel, touch or keyboard.
  const onIntent = useCallback(
    (dir: Direction) => {
      switch (phaseRef.current) {
        case "start":
          // Let the first clip finish; remember a scroll-down for when it does.
          if (dir === "down") pending.current = "down";
          break;
        case "loop": {
          if (pending.current) break;
          pending.current = dir;
          // Finish the current loop pass so the cut into the next clip is seamless.
          const loop = videos.current.loop;
          if (loop) {
            loop.loop = false;
            if (loop.ended || loop.paused) advanceFromLoop();
          }
          break;
        }
        case "idle":
          if (dir === "down") toPhase("start");
          break;
        case "done":
          if (dir === "up") toPhase("endRev");
          break;
        default:
          // end, endRev, startRev, leaving: let the clip play out.
          break;
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [toPhase],
  );

  const advanceFromLoop = () => {
    const dir = pending.current;
    pending.current = null;
    if (dir === "down") toPhase("end");
    else if (dir === "up") toPhase("startRev");
  };

  const onEnded = (clip: Clip) => {
    if (clip !== CLIP_FOR_PHASE[phaseRef.current]) return;
    switch (clip) {
      case "start":
        if (pending.current === "down") {
          pending.current = null;
          toPhase("end");
        } else {
          toPhase("loop");
        }
        break;
      case "loop":
        advanceFromLoop();
        break;
      case "end":
        finish();
        break;
      case "endRev":
        toPhase("loop");
        break;
      case "startRev":
        go("idle");
        break;
    }
  };

  // Kick off the sequence; skip it entirely for reduced-motion users.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      go("done");
      return;
    }
    window.scrollTo(0, 0);
    play("start");
    return () => window.clearTimeout(leaveTimer.current);
  }, [go, play]);

  const reducedMotion = useRef(false);
  useEffect(() => {
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  // Lock page scrolling whenever the overlay is up.
  const locked = phase !== "done" && phase !== "leaving";
  useEffect(() => {
    if (!locked) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [locked]);

  // Input listeners live for the whole visit so scrolling back up can reopen the intro.
  useEffect(() => {
    const isOpen = () => phaseRef.current !== "done" && phaseRef.current !== "leaving";
    /** On the landing page: only an upward scroll that starts at the very top counts. */
    const canReopen = () =>
      !reducedMotion.current &&
      phaseRef.current === "done" &&
      window.scrollY <= 0 &&
      atTopSince.current !== null &&
      performance.now() - atTopSince.current >= TOP_DWELL_MS;

    const onScroll = () => {
      if (window.scrollY <= 0) atTopSince.current ??= performance.now();
      else atTopSince.current = null;
    };

    const onWheel = (e: WheelEvent) => {
      if (isOpen()) {
        e.preventDefault();
        if (e.deltaY !== 0) onIntent(e.deltaY > 0 ? "down" : "up");
      } else if (e.deltaY < 0 && canReopen()) {
        e.preventDefault();
        onIntent("up");
      }
    };

    let touchStartY = 0;
    const onTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (e: TouchEvent) => {
      const delta = touchStartY - (e.touches[0]?.clientY ?? 0); // > 0: finger moved up = scroll down
      if (isOpen()) {
        e.preventDefault();
        if (Math.abs(delta) > SWIPE_PX) onIntent(delta > 0 ? "down" : "up");
      } else if (delta < -SWIPE_PX && canReopen()) {
        e.preventDefault();
        onIntent("up");
      }
    };

    const onKey = (e: KeyboardEvent) => {
      const down = DOWN_KEYS.has(e.key);
      const up = UP_KEYS.has(e.key);
      if (!down && !up) return;
      if (isOpen()) {
        e.preventDefault();
        onIntent(down ? "down" : "up");
      } else if (up && canReopen()) {
        e.preventDefault();
        onIntent("up");
      }
    };

    // Capture phase so smooth-scroll (Lenis) never sees events we consume.
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: false, capture: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true, capture: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false, capture: true });
    window.addEventListener("keydown", onKey, { capture: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel, { capture: true });
      window.removeEventListener("touchstart", onTouchStart, { capture: true });
      window.removeEventListener("touchmove", onTouchMove, { capture: true });
      window.removeEventListener("keydown", onKey, { capture: true });
    };
  }, [onIntent]);

  const activeClip = phase === "leaving" ? leavingClip.current : CLIP_FOR_PHASE[phase];
  const hidden = phase === "done" || phase === "leaving";

  return (
    <div
      className={`fixed inset-0 z-[200] bg-black transition-opacity ease-out ${
        hidden ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
      style={{ transitionDuration: `${FADE_MS}ms` }}
      data-lenis-prevent
      aria-hidden={hidden}
      role="presentation"
    >
      {(Object.keys(SOURCES) as Clip[]).map((clip) => (
        <video
          key={clip}
          ref={(el) => {
            videos.current[clip] = el;
          }}
          src={SOURCES[clip]}
          className={`absolute inset-0 h-full w-full object-cover ${
            activeClip === clip ? "opacity-100" : "opacity-0"
          }`}
          muted
          playsInline
          preload="auto"
          onEnded={() => onEnded(clip)}
          aria-hidden="true"
        />
      ))}

      {(phase === "loop" || phase === "idle") && (
        <button
          type="button"
          onClick={() => onIntent("down")}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-xs uppercase tracking-[0.3em] text-white/80 animate-pulse"
        >
          Scroll to enter
          <span className="block h-8 w-px bg-white/60" aria-hidden="true" />
        </button>
      )}

      {!hidden && (
        <button
          type="button"
          onClick={finish}
          className="absolute top-6 right-6 text-xs uppercase tracking-[0.2em] text-white/60 hover:text-white transition-colors"
        >
          Skip intro
        </button>
      )}
    </div>
  );
}
