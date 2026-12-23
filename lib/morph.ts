/**
 * Card → dialog photo morph, using the browser's View Transitions API.
 *
 * Opening: the clicked card's photo is named "club-photo", the browser takes a picture of the page,
 * the dialog opens, and the dialog's first photo takes the name. The browser then animates the
 * photo from its spot on the card into the dialog. Closing plays it the other way, back into the
 * same card. Browsers without view transitions, and shoppers who ask for reduced motion, just get
 * the dialog opening and closing as before.
 */

const NAME = "club-photo";
const INFO = "club-info";

/** The card the open dialog came from, so closing can fly the photo back into it. */
let source: HTMLElement | null = null;

const canMorph = () =>
  typeof document !== "undefined" &&
  "startViewTransition" in document &&
  !matchMedia("(prefers-reduced-motion: reduce)").matches;

const cardPhoto = (card: HTMLElement | null) =>
  card?.closest(".card")?.querySelector<HTMLElement>(".card-img img") ?? null;

/** The dialog photo being shown (the first one when it opens; whichever the shopper swiped to when it closes). */
function dialogPhoto() {
  const car = document.querySelector<HTMLElement>("dialog.dlg[open] .car");
  const imgs = car ? [...car.querySelectorAll<HTMLElement>("img")] : [];
  return imgs[Math.round(car ? car.scrollLeft / Math.max(car.clientWidth, 1) : 0)] ?? imgs[0] ?? null;
}

const dialogInfo = () => document.querySelector<HTMLElement>("dialog.dlg[open] .dinfo");

/** True when the element is on screen, and inside the visible part of the carousel if it is in one. */
function visible(el: HTMLElement) {
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false;
  const vp = el.closest(".feat-viewport")?.getBoundingClientRect();
  return !vp || (r.right > vp.left + 8 && r.left < vp.right - 8);
}

/** Waits (briefly) for an image to be ready to paint, so the morph doesn't land on a blank photo. */
const ready = (img: HTMLElement | null) =>
  img instanceof HTMLImageElement
    ? Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 250))])
    : Promise.resolve();

function name(el: HTMLElement | null, n: string) {
  if (el) el.style.viewTransitionName = n;
}

/** Opens the dialog. `open` must render it synchronously (e.g. with flushSync). */
export function openWithMorph(from: HTMLElement | null, open: () => void) {
  const photo = cardPhoto(from);
  source = from?.closest<HTMLElement>(".card") ?? null;
  if (!photo || !canMorph() || !visible(photo)) {
    open();
    return;
  }
  name(photo, NAME);
  const t = document.startViewTransition(async () => {
    name(photo, "");
    open();
    const big = dialogPhoto();
    name(big, NAME);
    name(dialogInfo(), INFO);
    await ready(big);
  });
  t.finished.finally(() => {
    name(dialogPhoto(), "");
    name(dialogInfo(), "");
  });
}

/** Closes the dialog, flying the photo back into the card it came from when that card is still in view. */
export function closeWithMorph(close: () => void) {
  const back = cardPhoto(source);
  const big = dialogPhoto();
  source = null;
  if (!back || !big || !canMorph() || !visible(back)) {
    close();
    return;
  }
  const info = dialogInfo();
  name(big, NAME);
  name(info, INFO);
  const t = document.startViewTransition(() => {
    name(big, "");
    close();
    name(back, NAME);
  });
  t.finished.finally(() => {
    name(back, "");
    name(info, "");
  });
}
