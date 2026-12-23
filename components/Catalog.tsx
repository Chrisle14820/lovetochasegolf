"use client";
import {
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import Papa from "papaparse";
import {
  CSV_URL,
  type CatalogRow,
  type Club,
  buildCategories,
  comingSoon,
  matches,
  money,
  toClub,
} from "@/lib/catalog";
import Hero from "./Hero";
import ClubCard from "./ClubCard";
import FeaturedCarousel from "./FeaturedCarousel";
import ClubDialog from "./ClubDialog";
import { openWithMorph } from "@/lib/morph";
import PicksTray from "./PicksTray";

const PICKS_KEY = "ltc-picks";

export default function Catalog() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [updated, setUpdated] = useState("");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Set<string>>(() => new Set());
  const [openTag, setOpenTag] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
  const toggleSection = (key: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  const bar = useRef<HTMLElement>(null);

  // Touch screens swipe the chips natively; this lets a mouse drag them too.
  const chipsDragged = useRef(false);
  const dragChips = (e: ReactPointerEvent<HTMLDivElement>) => {
    chipsDragged.current = false;
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = e.currentTarget;
    // Leave presses on the scrollbar to the browser.
    if (e.clientY >= el.getBoundingClientRect().top + el.clientHeight) return;
    const startX = e.clientX;
    const startLeft = el.scrollLeft;
    const drag = new AbortController();
    const { signal } = drag;
    const stop = () => drag.abort();
    window.addEventListener(
      "pointermove",
      (ev) => {
        if (!ev.buttons) return stop();
        const dx = ev.clientX - startX;
        if (Math.abs(dx) > 5) chipsDragged.current = true;
        if (chipsDragged.current) el.scrollLeft = startLeft - dx;
      },
      { signal },
    );
    window.addEventListener("pointerup", stop, { signal });
    window.addEventListener("pointercancel", stop, { signal });
  };

  // Load the live catalog from the public Google Sheet.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch(`${CSV_URL}&cb=${Date.now()}`);
        if (!r.ok) throw new Error(String(r.status));
        const rows = Papa.parse<CatalogRow>(await r.text(), {
          header: true,
          skipEmptyLines: true,
        }).data;
        const list = rows
          .filter(
            (row) => row.tag && row.name && !String(row.tag).startsWith("#"),
          )
          .map(toClub);
        if (cancelled) return;
        let saved: string[] = [];
        try {
          saved = JSON.parse(localStorage.getItem(PICKS_KEY) || "[]");
        } catch {}
        setClubs(list);
        setPicked(
          new Set(
            saved.filter((t) =>
              list.some((c) => c.tag === t && !comingSoon(c)),
            ),
          ),
        );
        setUpdated(
          new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
        );
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Remember picks between visits.
  useEffect(() => {
    if (status !== "ready") return;
    try {
      localStorage.setItem(PICKS_KEY, JSON.stringify([...picked]));
    } catch {}
  }, [picked, status]);

  // A URL ending in #TAG (e.g. #WG-14) opens that club.
  useEffect(() => {
    if (status !== "ready") return;
    const fromHash = () => {
      const t = decodeURIComponent(location.hash.slice(1)).trim().toUpperCase();
      if (t && clubs.some((c) => c.tag === t)) setOpenTag(t);
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [status, clubs]);

  // Clicking a card grows the dialog out of that card's photo (see lib/morph.ts).
  const openFrom = useCallback((tag: string, from?: HTMLElement) => {
    openWithMorph(from ?? null, () => flushSync(() => setOpenTag(tag)));
  }, []);

  const toggle = useCallback((tag: string) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  }, []);

  const categories = useMemo(() => buildCategories(clubs), [clubs]);
  const pickedItems = useMemo(
    () => clubs.filter((c) => picked.has(c.tag)),
    [clubs, picked],
  );
  const openClub = openTag
    ? (clubs.find((c) => c.tag === openTag) ?? null)
    : null;

  const q = query.trim().toLowerCase();
  const sections = categories
    .map(([key, label]) => ({
      key,
      label,
      rows: clubs.filter((c) => c.category === key && matches(c, category, q)),
    }))
    .filter((s) => s.rows.length);

  const stats =
    status === "loading"
      ? "Love To Chase Golf · loading inventory…"
      : status === "error"
        ? "Love To Chase Golf"
        : `${clubs.length} clubs · Love To Chase Golf · updated ${updated}`;

  const chips: [string, string, number][] = [
    ["all", "All", clubs.length],
    ...categories.map(([k, l]): [string, string, number] => [
      k,
      l,
      clubs.filter((c) => c.category === k).length,
    ]),
  ];

  return (
    <>
      <Hero stats={stats} />

      <nav className="bar" aria-label="Filter clubs" ref={bar}>
        <div className="wrap">
          <input
            className="search"
            type="search"
            placeholder="Search a brand, model or tag (e.g. Vokey, Spider, DR-21)"
            aria-label="Search clubs"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div
            className="chips"
            onPointerDown={dragChips}
            onClickCapture={(e) => {
              // Letting go after a drag shouldn't pick a chip (detail is 0 for keyboard clicks).
              if (chipsDragged.current && e.detail) e.stopPropagation();
            }}
          >
            {chips.map(([k, l, n]) => (
              <button
                key={k}
                className="chip"
                aria-pressed={category === k}
                onClick={() => {
                  setCategory(k);
                  if (bar.current)
                    window.scrollTo({
                      top: bar.current.offsetTop,
                      behavior: "smooth",
                    });
                }}
              >
                {l}
                <small>{n}</small>
              </button>
            ))}
          </div>
        </div>
      </nav>

      <main className="wrap" aria-live="polite">
        {status === "loading" && <p className="empty">Loading clubs…</p>}
        {status === "error" && (
          <p className="empty">
            Couldn&apos;t load the club list right now. Please refresh in a
            minute.
          </p>
        )}
        {/* Featured carousel: only on the full list, not while searching or filtering by type */}
        {status === "ready" && !q && category === "all" && (
          <FeaturedCarousel
            clubs={clubs.filter((c) => c.featured)}
            picked={picked}
            onOpen={openFrom}
            onToggle={toggle}
          />
        )}
        {status === "ready" && !sections.length && (
          <p className="empty">
            {clubs.length
              ? "No clubs match that search."
              : "No clubs listed right now – check back soon."}
          </p>
        )}
        {status === "ready" &&
          sections.map(({ key, label, rows }) => {
            const prices = rows.map((r) => r.price).filter((p) => p > 0);
            const lo = Math.min(...prices);
            const hi = Math.max(...prices);
            const range = prices.length
              ? lo === hi
                ? money(lo)
                : `${money(lo)}–${money(hi)}`
              : "";
            // While searching, every section with matches stays open so no result is hidden.
            const open = !!q || !collapsed.has(key);
            const gridId = `grid-${key.replace(/\W+/g, "-")}`;
            return (
              <section className="sec" key={key}>
                <h2>
                  <button
                    className="sec-toggle"
                    aria-expanded={open}
                    aria-controls={gridId}
                    onClick={() => toggleSection(key)}
                  >
                    {label}
                    <span className="sec-meta">
                      {rows.length}
                      {range ? " · " + range : ""}
                    </span>
                    <span className="chev" aria-hidden="true">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </span>
                  </button>
                </h2>
                <ul className="grid" id={gridId} hidden={!open}>
                  {rows.map((c) => (
                    <ClubCard
                      key={c.tag}
                      club={c}
                      picked={picked.has(c.tag)}
                      onOpen={openFrom}
                      onToggle={toggle}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
      </main>
      <div className="wrap foot">
        Prices are for local pickup in Arlington, TX. Ask about shipping and
        bundle pricing. Listings are removed once sold.
      </div>

      <ClubDialog
        club={openClub}
        picked={openClub ? picked.has(openClub.tag) : false}
        onToggle={toggle}
        onClose={() => setOpenTag(null)}
      />
      <PicksTray items={pickedItems} onClear={() => setPicked(new Set())} />
    </>
  );
}
