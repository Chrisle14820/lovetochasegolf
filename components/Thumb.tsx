"use client";
import { useState } from "react";

export function BallIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <circle cx="9" cy="9" r=".8" fill="currentColor" />
      <circle cx="13" cy="8" r=".8" fill="currentColor" />
      <circle cx="15" cy="12" r=".8" fill="currentColor" />
      <circle cx="10" cy="13" r=".8" fill="currentColor" />
    </svg>
  );
}

/** Row thumbnail: the club's first photo, or a golf-ball placeholder if there is none or it fails to load. */
export default function Thumb({ src }: { src?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed)
    return (
      <span className="th ph">
        <BallIcon />
      </span>
    );
  // eslint-disable-next-line @next/next/no-img-element -- static export; photos come from the repo or postimg
  return <img className="th" src={src} alt="" loading="lazy" onError={() => setFailed(true)} />;
}
