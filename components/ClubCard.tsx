"use client";
import { useState } from "react";
import { type Club, comingSoon, money } from "@/lib/catalog";
import { BallIcon } from "./Thumb";

type Props = {
  club: Club;
  picked: boolean;
  onOpen: (tag: string) => void;
  onToggle: (tag: string) => void;
};

/** Product card: photo, brand, model, specs, price box and an add-to-picks button. */
export default function ClubCard({ club: c, picked, onOpen, onToggle }: Props) {
  const [failed, setFailed] = useState(false);
  const src = c.photos[0];
  const mint = /^(mint|new)/i.test(c.condition);
  const soon = comingSoon(c);

  return (
    <li className={`card${picked ? " on" : ""}`}>
      <button
        className="card-img"
        onClick={() => onOpen(c.tag)}
        aria-label={`View ${c.tag} ${c.name}`}
      >
        {src && !failed ? (
          // eslint-disable-next-line @next/next/no-img-element -- static export; photos come from the repo or postimg
          <img
            src={src}
            alt=""
            loading="lazy"
            onError={() => setFailed(true)}
          />
        ) : (
          <span className="card-ph">
            <BallIcon />
            <small>{soon ? "Club coming soon" : "Photo unavailable"}</small>
          </span>
        )}
        <span className="tag sm card-tag">{c.tag}</span>
        {c.isNew && <span className="new-badge card-new">New</span>}
        {c.photos.length > 1 && (
          <span className="card-count">{c.photos.length} photos</span>
        )}
      </button>

      <div className="card-body" onClick={() => onOpen(c.tag)}>
        <div className="card-brand">{c.brand}</div>
        <h3 className="card-model">{c.model}</h3>
        {c.specs && <p className="card-specs">{c.specs}</p>}
      </div>

      <div className="card-price">
        {c.condition && (
          <span className={`badge${mint ? " mint" : ""}`}>{c.condition}</span>
        )}
        {!soon && <span className="pr">{money(c.price)}</span>}
        <span className="card-note">Local pickup/dropoff in Arlington, TX</span>
      </div>

      <button
        className="card-add"
        aria-pressed={picked}
        disabled={soon}
        onClick={() => onToggle(c.tag)}
      >
        {soon ? "Coming soon" : picked ? "✓ In my picks" : "+ Add to picks"}
      </button>
    </li>
  );
}
