"use client";
import { useEffect, useRef, useState } from "react";
import { CONFIG, type Club, money, pickMessage } from "@/lib/catalog";
import { trapTab } from "@/lib/trapTab";

/** Bottom tray listing the shopper's picks, with ways to message the seller. */
export default function PicksTray({ items, onClear }: { items: Club[]; onClear: () => void }) {
  const [copyLabel, setCopyLabel] = useState("Copy message");
  const [showMsg, setShowMsg] = useState(false);
  // Messenger notice: null = closed, "copied" = clipboard worked, "manual" = they must copy it themselves
  const [notice, setNotice] = useState<null | "copied" | "manual">(null);
  const noticeRef = useRef<HTMLDialogElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    const d = noticeRef.current;
    if (!d) return;
    if (notice && !d.open) {
      try {
        d.showModal();
      } catch {
        d.setAttribute("open", "");
      }
    } else if (!notice && d.open) d.close();
  }, [notice]);

  const total = items.reduce((a, c) => a + c.price, 0);
  const message = pickMessage(items);
  const messengerUrl = "https://m.me/" + encodeURIComponent(CONFIG.MESSENGER);

  // Messenger links can't carry text, so copy the message first and tell them to paste it.
  const startMessenger = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setNotice("copied");
    } catch {
      setNotice("manual");
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopyLabel("Copied!");
      setShowMsg(false);
    } catch {
      setShowMsg(true);
      setCopyLabel("Copy the text below");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopyLabel("Copy message"), 2200);
  };

  return (
    <div className={`tray${items.length ? " show" : ""}`} role="region" aria-label="Your picks">
      <div className="wrap">
        <div className="sum">
          <span>
            {items.length} {items.length === 1 ? "club" : "clubs"}
          </span>{" "}
          · <b>{money(total)}</b>
          <div className="picks">{items.map((c) => c.tag).join(", ")}</div>
        </div>
        <button
          className="btn g"
          onClick={() => {
            setShowMsg(false);
            onClear();
          }}
        >
          Clear
        </button>
        {CONFIG.MESSENGER && (
          <button className="btn y" onClick={startMessenger}>
            Copy &amp; open Messenger
          </button>
        )}
        {CONFIG.PHONE && (
          <a className="btn g lnk" href={`sms:${CONFIG.PHONE}?&body=${encodeURIComponent(message)}`}>
            Text me
          </a>
        )}
        <button className="btn y" onClick={copy}>
          {copyLabel}
        </button>
        <div className={`msg${showMsg ? " show" : ""}`}>{showMsg ? message : ""}</div>
      </div>

      <dialog
        className="notice"
        ref={noticeRef}
        aria-labelledby="notice-title"
        onClose={() => setNotice(null)}
        onKeyDown={trapTab}
        onClick={(e) => e.target === e.currentTarget && setNotice(null)}
      >
        <h3 id="notice-title">{notice === "manual" ? "Copy your message" : "✓ Your message is copied"}</h3>
        <p>
          {notice === "manual"
            ? "Copy the message below, then open Messenger, paste it into the chat and press send."
            : "Open Messenger, tap the message box, paste it in and press send."}
        </p>
        <pre className="notice-msg">{message}</pre>
        <div className="notice-btns">
          <button className="btn g" onClick={() => setNotice(null)}>
            Cancel
          </button>
          <a
            className="btn y lnk"
            href={messengerUrl}
            target="_blank"
            rel="noopener"
            onClick={() => setNotice(null)}
          >
            Open Messenger
          </a>
        </div>
      </dialog>
    </div>
  );
}
