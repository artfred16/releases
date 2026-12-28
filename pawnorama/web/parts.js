// The small sums, apart from the page so that parts.test.js can check them.

/** Where the wallpapers are. Beside the page on the releases site; anywhere else, such as pawnorama.pages.dev, that same gallery is used. */
export const galleryFor = (page) => new URL(new URL(page).pathname.startsWith("/releases/") ? "../gallery/" : "https://artfred16.github.io/releases/pawnorama/gallery/", page);

/** How far along to cut a picture that is too wide, 0 (left) to 1 (right), so that `focus` ends up in the middle or as near as it can. */
export function focusShift(focus, ratio, screen) {
  const extra = ratio / screen - 1; // how much of a screen's width is left over
  if (extra <= 0) return 0.5;
  return Math.min(1, Math.max(0, (focus * (extra + 1) - 0.5) / extra));
}

export const upright = (width = innerWidth, height = innerHeight) => height > width;

/** The wallpapers before and after this one, in a ring. Null if there is nothing to turn to. */
export function neighbours(list, current) {
  const i = list.indexOf(current), n = list.length;
  return n < 2 || i < 0 ? null : [list[(i - 1 + n) % n], list[(i + 1) % n]];
}

/** A title from a file name. */
export const nameOf = (file) => file.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim() || "My video";

/** The part of a file that a browser asked for with "bytes=from-to", or null if that part isn't there. */
export function range(header, size) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(header ?? ""); if (!m || (!m[1] && !m[2])) return null;
  const from = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2])), to = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  return from <= to && from < size ? [from, to] : null;
}
