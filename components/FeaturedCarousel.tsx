"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import type { Club } from "@/lib/catalog";
import ClubCard from "./ClubCard";

type Props = {
  clubs: Club[];
  picked: Set<string>;
  onOpen: (tag: string, from?: HTMLElement) => void;
  onToggle: (tag: string) => void;
};

const AUTO_MS = 8000; // time on each card before sliding to the next

/**
 * Where each stop sits: one peek and one gap in from the left edge, so a slice of the
 * previous card shows on the left and a slice of the next card on the right.
 * The sizes come from the --peek and --gap CSS variables, which change with screen width.
 */
function peekAlign(viewport: { current: HTMLElement | null }) {
  return () => {
    if (!viewport.current) return 0;
    const css = getComputedStyle(viewport.current);
    return (
      (parseFloat(css.getPropertyValue("--peek")) || 0) +
      (parseFloat(css.getPropertyValue("--gap")) || 0)
    );
  };
}

/**
 * "Featured this week": an Embla carousel of the clubs ticked Featured in the sheet.
 * It loops, slides one card at a time, and shows a slice of the previous and next cards at the edges. Dragging or tabbing into the cards stops it,
 * and the play button starts it again. It starts stopped for people who prefer reduced motion.
 */
export default function FeaturedCarousel({
  clubs,
  picked,
  onOpen,
  onToggle,
}: Props) {
  const viewportEl = useRef<HTMLDivElement | null>(null);
  const [viewportRef, embla] = useEmblaCarousel(
    // inViewThreshold: a card only counts as "in view" when nearly all of it shows, so the peeks don't.
    { loop: true, align: peekAlign(viewportEl), inViewThreshold: 0.9 },
    [
      Autoplay({
        delay: AUTO_MS,
        playOnInit:
          typeof window !== "undefined" &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      }),
    ],
  );
  const [scrollable, setScrollable] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Keep the buttons in step with Embla: arrows only when there's somewhere to scroll,
  // and the play/pause icon matching whether autoplay is running.
  useEffect(() => {
    if (!embla) return;
    // Embla fires autoplay:play / autoplay:stop just before isPlaying() changes, so go by the event itself.
    const sync = () => {
      setScrollable(embla.canScrollNext() || embla.canScrollPrev());
      setPlaying(!!embla.plugins().autoplay?.isPlaying());
    };
    const onPlay = () => setPlaying(true);
    const onStop = () => setPlaying(false);
    sync();
    embla
      .on("reInit", sync)
      .on("autoplay:play", onPlay)
      .on("autoplay:stop", onStop);
    return () => {
      embla
        .off("reInit", sync)
        .off("autoplay:play", onPlay)
        .off("autoplay:stop", onStop);
    };
  }, [embla]);

  // Mark the half-visible cards at the edges with .peek, so CSS can leave them out of the hover lift.
  useEffect(() => {
    if (!embla) return;
    const mark = () => {
      const inView = new Set(embla.slidesInView());
      embla.slideNodes().forEach((slide, i) => slide.classList.toggle("peek", !inView.has(i)));
    };
    mark();
    embla.on("slidesInView", mark).on("reInit", mark);
    return () => {
      embla.off("slidesInView", mark).off("reInit", mark);
    };
  }, [embla]);

  // Embla needs the viewport node, and peekAlign reads the peek and gap sizes off it.
  const setViewport = useCallback(
    (el: HTMLDivElement | null) => {
      viewportEl.current = el;
      viewportRef(el);
    },
    [viewportRef],
  );

  // Arrows restart the countdown so the next auto-slide doesn't come right after a click.
  const go = useCallback(
    (dir: 1 | -1) => {
      if (!embla) return;
      if (dir === 1) embla.scrollNext();
      else embla.scrollPrev();
      embla.plugins().autoplay?.reset();
    },
    [embla],
  );

  const togglePlay = useCallback(() => {
    const autoplay = embla?.plugins().autoplay;
    if (!autoplay) return;
    if (autoplay.isPlaying()) autoplay.stop();
    else autoplay.play();
  }, [embla]);

  if (!clubs.length) return null;

  return (
    <section
      className="feat"
      aria-roledescription="carousel"
      aria-label="Featured clubs"
    >
      <div className="feat-head">
        <h2>
          <span className="feat-star" aria-hidden="true">
            ★
          </span>{" "}
          Featured this week
          <span className="sec-meta">{clubs.length}</span>
        </h2>
        {scrollable && (
          <div className="feat-nav">
            <button
              className="feat-play"
              aria-label={playing ? "Pause slideshow" : "Play slideshow"}
              title={playing ? "Pause" : "Play"}
              onClick={togglePlay}
            >
              {playing ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" />
                </svg>
              )}
            </button>
            <button aria-label="Previous featured club" onClick={() => go(-1)}>
              ‹
            </button>
            <button aria-label="Next featured club" onClick={() => go(1)}>
              ›
            </button>
          </div>
        )}
      </div>
      {/* Embla: the viewport clips, the track is the moving flex row, each card is a slide. */}
      <div className="feat-viewport" ref={setViewport}>
        <ul className="feat-track" aria-live={playing ? "off" : "polite"}>
          {clubs.map((c) => (
            <ClubCard
              key={c.tag}
              club={c}
              picked={picked.has(c.tag)}
              onOpen={onOpen}
              onToggle={onToggle}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
