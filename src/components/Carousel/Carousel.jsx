import {
  Children,
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { accent } from "../../lib/accent";
import { cn } from "../../lib/cn";
import { useControllableState } from "../../lib/hooks";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
} from "../../lib/icons";
import {
  clampIndex,
  keyTarget,
  maxIndex,
  nearestIndex,
  resolvePerView,
  stepIndex,
} from "./slides";
import { useLabels } from "../../lib/labels";

const arrow =
  "absolute top-1/2 z-10 m-0 inline-flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-solid border-(--ui-border-subtle) bg-(--ui-bg) p-1.5 text-(--ui-fg) shadow-sm transition-colors hover:bg-(--ui-bg-subtle) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary) disabled:cursor-not-allowed disabled:opacity-40";

const smallButton =
  "m-0 inline-flex size-6 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-(--ui-fg-muted) transition-colors hover:text-(--ui-fg) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary)";

// Screen widths for `slidesPerView` objects, in rem like the rest of the library.
const SM = "(min-width: 40rem)";
const LG = "(min-width: 64rem)";
const REDUCED = "(prefers-reduced-motion: reduce)";

const matches = (query) =>
  typeof window !== "undefined" && window.matchMedia?.(query).matches;

/** Re-renders when a media query changes; false on the server. */
function useMedia(query) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia?.(query);
    if (!mq) return;
    const update = () => setOn(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, [query]);
  return on;
}

const DEFAULT_LABELS = {
  label: "Carousel",
  slideLabel: (i, n) => `${i + 1} of ${n}`,
  previousLabel: "Previous slide",
  nextLabel: "Next slide",
  dotLabel: (i) => `Go to slide ${i + 1}`,
  playLabel: "Start autoplay",
  pauseLabel: "Stop autoplay",
  roleDescription: "carousel",
  slideRoleDescription: "slide",
};

/**
 * Carousel: slides side by side that you swipe, scroll or step through. Each
 * child is one slide. `className` lands on the root.
 *
 * It is a scrolling track (so touch, trackpad and the mouse wheel work as they
 * do everywhere) that snaps to a slide, with previous and next buttons and a
 * row of dots. Arrow Left / Right, Home and End step through the slides when
 * the track has the focus.
 *
 * Several slides at once: `slidesPerView` is a number, or an object by screen
 * width, `{ base: 1, sm: 2, lg: 3 }` (from 40rem and from 64rem). `gap` is the
 * space between slides, in rem. A step moves one slide; there is one dot for
 * each place the carousel can stop.
 *
 * `loop` makes the buttons, the keys and the autoplay go from the last slide
 * back to the first (and the other way round) instead of stopping.
 *
 * Autoplay: `autoPlay` moves on every `interval` ms (5000). It pauses while
 * the pointer is over the carousel, while the focus is inside it, while a
 * finger is down, and while the tab is hidden, and it starts paused for people
 * who ask for reduced motion. A play / pause button (`showPlayPause`, shown
 * with `autoPlay`) lets anyone stop it for good; screen readers are told about
 * new slides only while it is not moving. Autoplay goes back to the first slide
 * after the last one, even without `loop`.
 *
 * Control it with `index` + `onIndexChange(index)`, or start it on `defaultIndex`
 * (the index of the first slide in view). `label` names the carousel
 * (`slideLabel(index, count)` names a slide, "1 of 5"), and `previousLabel`,
 * `nextLabel`, `dotLabel(index)`, `playLabel` and `pauseLabel` name the buttons,
 * for another language. `showDots` and `showArrows` hide them.
 *
 * State attributes: data-active on the dot and on the slides in view, data-playing
 * on the root while autoplay is running.
 */
const Carousel = /* @__PURE__ */ forwardRef(function Carousel(
  {
    children,
    index,
    defaultIndex = 0,
    onIndexChange,
    slidesPerView = 1,
    gap = 0,
    loop = false,
    autoPlay = false,
    interval = 5000,
    pauseOnHover = true,
    showArrows = true,
    showDots = true,
    showPlayPause,
    label,
    slideLabel,
    previousLabel,
    nextLabel,
    dotLabel,
    playLabel,
    pauseLabel,
    className = "",
    color,
    style,
    ...props
  },
  ref,
) {
  const t = useLabels("Carousel", DEFAULT_LABELS, {
    label,
    slideLabel,
    previousLabel,
    nextLabel,
    dotLabel,
    playLabel,
    pauseLabel,
  });
  const slides = Children.toArray(children);
  const count = slides.length;
  const wide = { sm: useMedia(SM), lg: useMedia(LG) };
  const perView = resolvePerView(slidesPerView, wide, count);
  const max = maxIndex(count, perView);
  const spacing = Number.isFinite(gap) && gap > 0 ? gap : 0;

  const trackRef = useRef(null);
  const slideRefs = useRef([]);
  const [value, setValue] = useControllableState({
    value: index,
    defaultValue: clampIndex(defaultIndex, count),
    onChange: onIndexChange,
  });
  const current = Math.min(clampIndex(value, count), max);
  const wrap = loop || autoPlay;

  const synced = useRef(current);

  const scrollToIndex = useCallback(
    (i, smooth = true) => {
      const track = trackRef.current;
      const slide = slideRefs.current[Math.min(i, max)];
      if (!track || !slide) return;
      track.scrollTo({
        left: slide.offsetLeft,
        behavior: smooth && !matches(REDUCED) ? "smooth" : "auto",
      });
    },
    [max],
  );

  const goTo = (i) => {
    const target = Math.min(clampIndex(i, count), max);
    scrollToIndex(target);
    synced.current = target;
    if (target !== current) setValue(target);
  };
  const step = (delta, wrapAround = loop) =>
    goTo(stepIndex(current, delta, max, wrapAround));

  // Start on `defaultIndex`, and follow a controlled `index` that changed
  // from outside, without animating the first one.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (current > 0) scrollToIndex(current, false);
    } else if (current !== synced.current) scrollToIndex(current);
    synced.current = current;
  }, [current, scrollToIndex]);

  // The scroll position decides the index once the track has stopped moving,
  // so a long smooth scroll does not report every slide it passes.
  const settle = useRef(0);
  useEffect(() => () => clearTimeout(settle.current), []);
  function onScroll() {
    clearTimeout(settle.current);
    settle.current = setTimeout(() => {
      const track = trackRef.current;
      if (!track) return;
      const offsets = slideRefs.current.map((s) => s?.offsetLeft ?? 0);
      const next = nearestIndex(offsets, track.scrollLeft, max);
      synced.current = next;
      if (next !== current) setValue(next);
    }, 90);
  }

  function onKeyDown(e) {
    if (e.target !== e.currentTarget) return;
    const target = keyTarget(e.key, current, max);
    if (target === null) return;
    e.preventDefault();
    if (e.key === "ArrowRight" || e.key === "ArrowLeft")
      step(e.key === "ArrowRight" ? 1 : -1);
    else goTo(target);
  }

  // ---- autoplay
  const reduced = useMedia(REDUCED);
  const [playing, setPlaying] = useState(null); // null: not chosen yet
  const wants = playing ?? (Boolean(autoPlay) && !reduced);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const update = () => setHidden(document.visibilityState === "hidden");
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  const paused = (pauseOnHover && hovered) || focused || touching || hidden;
  const running = Boolean(autoPlay) && wants && !paused && count > 1;
  const wait = Math.max(1000, Number(interval) || 5000);

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => step(1, true), wait);
    return () => clearTimeout(timer);
    // `current` restarts the countdown after every move, by hand or not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, current, wait, max]);

  if (count === 0) return null;
  const withPlayPause = (showPlayPause ?? Boolean(autoPlay)) && count > 1;
  const slideBasis =
    perView === 1
      ? "100%"
      : `calc((100% - ${spacing * (perView - 1)}rem) / ${perView})`;

  return (
    <section
      ref={ref}
      aria-roledescription={t.roleDescription}
      aria-label={t.label}
      data-playing={running ? "" : undefined}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      onPointerDown={(e) => e.pointerType !== "mouse" && setTouching(true)}
      onPointerUp={() => setTouching(false)}
      onPointerCancel={() => setTouching(false)}
      // Only a keyboard focus pauses it: a click on a button leaves the focus
      // there, and the carousel would look stuck.
      onFocus={(e) => setFocused(e.target.matches?.(":focus-visible") ?? true)}
      onBlur={(e) =>
        !e.currentTarget.contains(e.relatedTarget) && setFocused(false)
      }
      className={cn("relative min-w-0", className)}
      {...accent(color, style)}
      {...props}
    >
      <div
        ref={trackRef}
        tabIndex={0}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        aria-live={running ? "off" : "polite"}
        style={{ gap: `${spacing}rem` }}
        className="relative flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[0.5rem] outline-hidden [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary) [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <div
            key={slide.key ?? i}
            ref={(node) => {
              slideRefs.current[i] = node;
            }}
            role="group"
            aria-roledescription={t.slideRoleDescription}
            aria-label={t.slideLabel(i, count)}
            data-active={i >= current && i < current + perView ? "" : undefined}
            style={{ flexBasis: slideBasis }}
            className="box-border min-w-0 shrink-0 grow-0 snap-start"
          >
            {slide}
          </div>
        ))}
      </div>
      {showArrows && max > 0 && (
        <>
          <button
            type="button"
            aria-label={t.previousLabel}
            disabled={!loop && current === 0}
            onClick={() => step(-1)}
            className={cn(arrow, "left-2")}
          >
            <ChevronLeftIcon className="size-4" />
          </button>
          <button
            type="button"
            aria-label={t.nextLabel}
            disabled={!loop && current === max}
            onClick={() => step(1)}
            className={cn(arrow, "right-2")}
          >
            <ChevronRightIcon className="size-4" />
          </button>
        </>
      )}
      {((showDots && max > 0) || withPlayPause) && (
        <div className="mt-3 flex items-center justify-center gap-3">
          {withPlayPause && (
            <button
              type="button"
              aria-label={wants ? t.pauseLabel : t.playLabel}
              onClick={() => setPlaying(!wants)}
              className={smallButton}
            >
              {wants ? (
                <PauseIcon className="size-3.5" />
              ) : (
                <PlayIcon className="size-3.5" />
              )}
            </button>
          )}
          {showDots && max > 0 && (
            <div className="flex gap-2">
              {Array.from({ length: max + 1 }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={t.dotLabel(i)}
                  aria-current={i === current ? "true" : undefined}
                  data-active={i === current ? "" : undefined}
                  onClick={() => goTo(i)}
                  className={cn(
                    "m-0 size-2 cursor-pointer rounded-full border-0 p-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--ui-primary)",
                    i === current
                      ? "bg-(--ui-primary)"
                      : "bg-(--ui-border) hover:bg-(--ui-fg-subtle)",
                  )}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
});

export default Carousel;
