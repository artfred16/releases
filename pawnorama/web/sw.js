// Makes the web version open and play without internet: the page itself, the pictures seen so far, and the videos people keep.
import { range, galleryFor } from "./parts.js";
const HERE = new URL("./", location.href).href, GALLERY = galleryFor(location.href).href;
const PAGE = "pawnorama-page-1", PICTURES = "pawnorama-pictures", VIDEOS = "pawnorama-videos";
const FILES = ["./", "style.css", "app.js", "parts.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", `${GALLERY}index.json`];

addEventListener("install", (e) => { skipWaiting(); e.waitUntil(caches.open(PAGE).then((c) => c.addAll(FILES))); });
addEventListener("activate", (e) => e.waitUntil(Promise.all([clients.claim(),
  caches.keys().then((all) => Promise.all(all.filter((n) => n.startsWith("pawnorama-page-") && n !== PAGE).map((n) => caches.delete(n))))])));

addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || !(url.href.startsWith(HERE) || url.href.startsWith(GALLERY))) return;
  if (url.pathname.endsWith(".mp4")) { if (e.request.cache !== "no-store") e.respondWith(video(e.request)); }
  else if (url.href.startsWith(GALLERY) && url.pathname.endsWith(".jpg")) e.respondWith(newest(e.request, PICTURES));
  else e.respondWith(newest(e.request, PAGE));
});

/** From the internet, and remembered. Without internet, the last one. */
async function newest(request, name) {
  const store = await caches.open(name);
  try { const answer = await fetch(request); if (answer.ok) store.put(request, answer.clone()); return answer; }
  catch (problem) { const old = await store.match(request, { ignoreSearch: true }); if (old) return old; throw problem; }
}

/** Safari asks for videos in parts, and plays them only if it gets exactly those. */
async function video(request) {
  const old = await (await caches.open(VIDEOS)).match(request.url);
  if (!old) return fetch(request);
  const all = await old.blob(), asked = request.headers.get("range"), headers = { "content-type": "video/mp4", "accept-ranges": "bytes" };
  if (!asked) return new Response(all, { headers: { ...headers, "content-length": all.size } });
  const part = range(asked, all.size);
  if (!part) return new Response(null, { status: 416, headers: { "content-range": `bytes */${all.size}` } });
  return new Response(all.slice(part[0], part[1] + 1, "video/mp4"), { status: 206, headers: { ...headers, "content-range": `bytes ${part[0]}-${part[1]}/${all.size}`, "content-length": part[1] - part[0] + 1 } });
}
