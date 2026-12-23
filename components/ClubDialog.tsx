"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { type Club, comingSoon, detailLine, money } from "@/lib/catalog";
import { trapTab } from "@/lib/trapTab";
import { closeWithMorph } from "@/lib/morph";

type Props = {
  club: Club | null;
  picked: boolean;
  onToggle: (tag: string) => void;
  onClose: () => void;
};

/** Club details with a swipeable photo carousel, shown in a native <dialog>. */
export default function ClubDialog({ club, picked, onToggle, onClose }: Props) {
  const dlg = useRef<HTMLDialogElement>(null);
  const car = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  // A layout effect, so the dialog is open by the time a card's morph (lib/morph.ts) looks for it.
  useLayoutEffect(() => {
    const d = dlg.current;
    if (!d) return;
    if (club) {
      if (!d.open) {
        try {
          d.showModal();
        } catch {
          d.setAttribute("open", "");
        }
      }
      // Reset to the first photo only once the dialog is visible: while it is closed the
      // carousel has no layout, so the browser ignores scrollLeft and keeps the old position.
      if (car.current) car.current.scrollLeft = 0;
      setIndex(0);
    } else if (d.open) d.close();
  }, [club]);

  const photos = club?.photos ?? [];
  const many = photos.length > 1;

  const shut = () => closeWithMorph(() => dlg.current?.close());

  const step = (n: number) => {
    const c = car.current;
    if (c) c.scrollBy({ left: n * c.clientWidth, behavior: "smooth" });
  };
  const onScroll = () => {
    const c = car.current;
    if (c) setIndex(Math.round(c.scrollLeft / Math.max(c.clientWidth, 1)));
  };

  return (
    <dialog
      className="dlg"
      ref={dlg}
      aria-label="Club details"
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault(); // Esc: close with the morph back into the card
        shut();
      }}
      onClick={(e) => e.target === e.currentTarget && shut()}
      onKeyDown={(e) => {
        trapTab(e);
        if (e.key === "ArrowLeft") step(-1);
        if (e.key === "ArrowRight") step(1);
      }}
    >
      <button
        className="x"
        aria-label="Close"
        onClick={shut}
      >
        ×
      </button>
      <div className="carw">
        <div className="car" ref={car} onScroll={onScroll}>
          {photos.length ? (
            photos.map((u, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- static export
              <img
                key={u}
                src={u}
                alt={`${club?.name} photo ${i + 1}`}
                loading={i ? "lazy" : "eager"}
              />
            ))
          ) : (
            <div className="none">Club coming soon</div>
          )}
        </div>
        <button
          className="nav p"
          aria-label="Previous photo"
          hidden={!many}
          onClick={() => step(-1)}
        >
          ‹
        </button>
        <button
          className="nav n"
          aria-label="Next photo"
          hidden={!many}
          onClick={() => step(1)}
        >
          ›
        </button>
        <span className="cnt" hidden={!many}>
          {index + 1} / {photos.length}
        </span>
      </div>
      {club && (
        <div className="dinfo">
          <div>
            <span className="tag">{club.tag}</span>
            {club.isNew && <span className="new-badge dlg-new">New</span>}
          </div>
          <h3>{club.name}</h3>
          <div className="dt">{detailLine(club)}</div>
          {club.notes && <p className="dnotes">{club.notes}</p>}
          <div className="drow">
            {!comingSoon(club) && (
              <div className="dprice">
                <span className="pr">{money(club.price)}</span>
              </div>
            )}
            <button
              className="btn dadd"
              aria-pressed={picked}
              disabled={comingSoon(club)}
              onClick={() => onToggle(club.tag)}
            >
              {comingSoon(club)
                ? "Coming soon"
                : picked
                  ? "✓ In my picks"
                  : "Add to my picks"}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
