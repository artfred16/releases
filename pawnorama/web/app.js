// Pawnorama in a browser: a moving picture frame for iPad, iPhone and computers. No build step and no libraries.
import { focusShift, upright, neighbours, nameOf } from "./parts.js";

const VERSION = "0.1.0";
const GALLERY = new URL("../gallery/", location.href);
const VIDEOS = "pawnorama-videos"; // the same name as in sw.js
const $ = (id) => document.getElementById(id);
const make = (tag, props = {}, ...inside) => { const e = Object.assign(document.createElement(tag), props); e.append(...inside); return e; };
const icon = (path) => { const t = document.createElement("template"); t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`; return t.content; };
const ICONS = { get: "M12 4v11m0 0l-4-4m4 4l4-4M5 19h14", kept: "M5 12.5l4.5 4.5L19 7.5", remove: "M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12", rename: "M4 20l1-4L16 5l3 3L8 19z" };
const device = /iPhone/.test(navigator.userAgent) ? "iPhone" : /iPad/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1) ? "iPad" : "device";
const isApp = navigator.standalone === true || matchMedia("(display-mode: standalone)").matches;

/** Small choices that are remembered. */
const choice = {
  get: (key, usual) => { try { return JSON.parse(localStorage.getItem(key)) ?? usual; } catch { return usual; } },
  set: (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private browsing */ } },
};

// ---- Your own videos, kept in this browser

const own = {
  db: null,
  async run(mode, work) {
    this.db ??= await new Promise((yes, no) => {
      const r = indexedDB.open("pawnorama", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("own", { keyPath: "id" });
      r.onsuccess = () => yes(r.result); r.onerror = () => no(r.error);
    });
    return new Promise((yes, no) => {
      const t = this.db.transaction("own", mode), r = work(t.objectStore("own"));
      t.oncomplete = () => yes(r.result); t.onerror = t.onabort = () => no(t.error);
    });
  },
  all() { return this.run("readonly", (s) => s.getAll()); },
  put(v) { return this.run("readwrite", (s) => s.put(v)); },
  remove(id) { return this.run("readwrite", (s) => s.delete(id)); },
};

/** Makes sure the browser can play the video, and takes a picture of it. */
async function lookAt(file) {
  // Safari gives black pictures of a video that is paused or not on the page, so it plays there unseen.
  const video = make("video", { muted: true, playsInline: true, loop: true, preload: "auto", className: "unseen", src: URL.createObjectURL(file) });
  document.body.append(video);
  try {
    await new Promise((yes, no) => { video.onloadeddata = yes; video.onerror = no; setTimeout(no, 15000); video.play().catch(() => {}); });
    if (!video.videoWidth) throw new Error("no picture");
    // Many videos fade in from black, so look further on until there is something to see.
    for (const part of [0.1, 0.3, 0.5]) {
      if (!Number.isFinite(video.duration)) break;
      await new Promise((yes) => { video.onseeked = yes; setTimeout(yes, 3000); video.currentTime = video.duration * part; });
      await new Promise((yes) => { video.requestVideoFrameCallback?.(yes); setTimeout(yes, 500); });
      if (!isBlack(video)) break;
    }
    return { still: await picture(video, 1280), width: video.videoWidth, height: video.videoHeight };
  } finally { const url = video.src; video.remove(); video.removeAttribute("src"); video.load(); URL.revokeObjectURL(url); }
}

function isBlack(video) {
  const c = make("canvas", { width: 16, height: 16 }).getContext("2d"); c.drawImage(video, 0, 0, 16, 16);
  return c.getImageData(0, 0, 16, 16).data.every((v, i) => i % 4 === 3 || v < 24);
}

function picture(video, longest = Infinity) {
  const scale = Math.min(1, longest / Math.max(video.videoWidth, video.videoHeight));
  const canvas = make("canvas", { width: Math.round(video.videoWidth * scale), height: Math.round(video.videoHeight * scale) });
  canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
  return new Promise((yes, no) => canvas.toBlob((b) => (b ? yes(b) : no(new Error("no picture"))), "image/jpeg", 0.93));
}

// ---- The wallpapers

/** A frame: id, title, author, category, isOwn, and looks for `wide` and `tall` screens: { still, video, focusX, ratio }. */
let frames = [], online = [], mine = [], kept = new Set(), filter = "All", problem = "";
const downloads = new Map(); // id → { done, stop }

const look = (frame) => (upright() && frame.tall) || frame.wide || frame.tall;

function fromGallery(item) {
  const at = (path) => new URL(path, GALLERY).href;
  const version = (v, name, ratio) => ({ still: at(v.still), video: at(`${item.id}/${name}.mp4`), focusX: v.focusX ?? 0.5, ratio });
  const frame = { id: item.id, title: item.title, author: item.author, category: item.category };
  if (item.shape === "tall") frame.tall = version(item, "web", 9 / 16);
  else { frame.wide = version(item, "web", 16 / 9); if (item.tall) frame.tall = version(item.tall, "web-tall", 9 / 16); }
  return frame;
}

function fromOwn(v) {
  return { id: v.id, title: v.title, isOwn: true, wide: { still: URL.createObjectURL(v.still), video: URL.createObjectURL(v.file), focusX: 0.5, ratio: v.width / v.height } };
}

async function loadGallery() {
  try {
    const answer = await fetch(new URL("index.json", GALLERY));
    if (!answer.ok) throw new Error(answer.status);
    const list = await answer.json();
    if (list.format !== 1) throw new Error("newer list");
    online = list.items.filter((i) => i.kind === "video").map(fromGallery); problem = "";
  } catch { problem = "The online gallery can’t be reached. You may be offline. Wallpapers you kept still play."; }
  await findKept(); show();
}

const videosOf = (frame) => [frame.wide, frame.tall].filter(Boolean).map((l) => l.video);

async function findKept() {
  if (!("caches" in window)) return;
  const there = new Set((await (await caches.open(VIDEOS)).keys()).map((r) => r.url));
  kept = new Set(online.filter((f) => videosOf(f).every((v) => there.has(v))).map((f) => f.id));
}

/** Keeps both shapes, so that turning the iPad works offline too. */
async function keep(frame) {
  const stop = new AbortController(), state = { done: 0, stop }; downloads.set(frame.id, state); show();
  try {
    navigator.storage?.persist?.();
    const store = await caches.open(VIDEOS), urls = videosOf(frame);
    const answers = await Promise.all(urls.map((u) => fetch(u, { signal: stop.signal, cache: "no-store" })));
    if (answers.some((a) => a.status !== 200)) throw new Error("not there");
    const total = answers.reduce((n, a) => n + Number(a.headers.get("content-length")), 0); let got = 0;
    await Promise.all(answers.map(async (a, i) => {
      const parts = [], reader = a.body.getReader();
      for (let r; !(r = await reader.read()).done;) { parts.push(r.value); got += r.value.length; const p = total ? got / total : 0; if (p - state.done > 0.02) { state.done = p; progress(frame.id); } }
      await store.put(urls[i], new Response(new Blob(parts, { type: "video/mp4" }), { headers: { "content-type": "video/mp4" } }));
    }));
    await Promise.all([frame.wide, frame.tall].filter(Boolean).map((l) => fetch(l.still))); // sw.js remembers the pictures
  } catch (e) {
    await forget(frame, false);
    if (e.name !== "AbortError") say(e.name === "QuotaExceededError" ? "There isn’t enough space for this one." : `“${frame.title}” could not be downloaded. Try again.`);
  }
  downloads.delete(frame.id); await findKept(); show();
}

async function forget(frame, then = true) {
  const store = await caches.open(VIDEOS); await Promise.all(videosOf(frame).map((v) => store.delete(v)));
  if (then) { await findKept(); show(); }
}

async function addVideos(files) {
  for (const file of files) {
    say(`Adding “${nameOf(file.name)}”…`);
    let found;
    try { found = await lookAt(file); } catch { say(`“${nameOf(file.name)}” can’t be played in this browser.`); continue; }
    try {
      await own.put({ id: `own-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, title: nameOf(file.name), file, added: Date.now(), ...found });
      navigator.storage?.persist?.(); say("");
    } catch (e) { say(e?.name === "QuotaExceededError" ? "“" + nameOf(file.name) + "” is too big for the space that is left." : `“${nameOf(file.name)}” can’t be kept here. A private window can’t keep videos: open Pawnorama in a normal one.`); }
  }
  await loadOwn(); filter = "All"; show();
}

async function loadOwn() {
  mine.forEach((f) => { images.delete(f.wide.still); URL.revokeObjectURL(f.wide.still); URL.revokeObjectURL(f.wide.video); });
  try { mine = (await own.all()).sort((a, b) => b.added - a.added).map(fromOwn); } catch { mine = []; }
}

// ---- The gallery on the page

function say(text) { $("note").textContent = text || problem; $("note").hidden = !(text || problem); }

const HERE = `On this ${device}`;
function shown() {
  if (filter === "All") return frames;
  if (filter === HERE) return frames.filter((f) => f.isOwn || kept.has(f.id));
  return frames.filter((f) => f.category === filter);
}

function show() {
  frames = [...mine, ...online];
  const names = ["All", HERE, ...new Set(online.map((f) => f.category))];
  if (!names.includes(filter)) filter = "All";
  $("filters").replaceChildren(...names.map((n) => { const b = make("button", { textContent: n, onclick: () => { filter = n; show(); } }); b.setAttribute("aria-pressed", n === filter); return b; }));
  if (!$("note").textContent.startsWith("“")) say("");
  $("cards").replaceChildren(...shown().map(card));
  if (filter === HERE && !shown().length) $("cards").replaceChildren(make("p", { textContent: "Nothing yet. Tap the arrow under a wallpaper to keep it here, and it plays without internet." }));
}

const images = new Map(); // picture address → its element, used again so that nothing blinks when the list is drawn again

function card(frame) {
  const small = (name, path, act) => { const b = make("button", { className: "small", title: name, onclick: act }, icon(path)); b.setAttribute("aria-label", `${name}: ${frame.title}`); return b; };
  const { still } = look(frame), image = images.get(still) ?? make("img", { src: still, alt: "", loading: "lazy", decoding: "async" });
  images.set(still, image);
  image.style.objectPosition = `${look(frame).focusX * 100}% 50%`;
  const open = make("button", { className: "open", onclick: () => play(frame.id) }, image);
  open.setAttribute("aria-label", `Play ${frame.title}`);
  const under = make("div", { className: "under" }, make("div", { className: "words" }, make("h2", { textContent: frame.title }), make("p", { textContent: frame.isOwn ? "Your video" : `By ${frame.author}` })));
  const running = downloads.get(frame.id);
  if (frame.isOwn) under.append(
    small("Rename", ICONS.rename, async () => { const title = prompt("Name", frame.title)?.trim(); if (!title) return; const v = (await own.all()).find((o) => o.id === frame.id); await own.put({ ...v, title }); await loadOwn(); show(); }),
    small("Delete", ICONS.remove, async () => { if (confirm(`Delete “${frame.title}”? Only Pawnorama’s copy is deleted.`)) { await own.remove(frame.id); await loadOwn(); show(); } }));
  else if (running) { const b = make("button", { className: "small", textContent: `${Math.round(running.done * 100)}%`, title: "Stop", onclick: () => running.stop.abort() }); b.dataset.progress = frame.id; b.setAttribute("aria-label", `Stop downloading ${frame.title}`); under.append(b); }
  else if (kept.has(frame.id)) under.append(small("Kept here. Remove", ICONS.kept, () => { if (confirm(`Remove “${frame.title}” from this ${device}? You can download it again.`)) forget(frame); }));
  else if ("caches" in window) under.append(small("Keep for offline", ICONS.get, () => keep(frame)));
  return make("article", { className: "card" }, open, under);
}

function progress(id) { const b = document.querySelector(`[data-progress="${id}"]`); if (b) b.textContent = `${Math.round(downloads.get(id).done * 100)}%`; }

// ---- The player

const player = $("player"), track = $("track");
let current = null, around = [], turning = false, hideTimer = 0, lock = null, opener = null;

function play(id, push = true) {
  // Offline, a wallpaper that isn't kept could only show its still.
  around = navigator.onLine ? shown() : shown().filter((f) => f.isOwn || kept.has(f.id));
  current = around.find((f) => f.id === id) ?? frames.find((f) => f.id === id);
  if (!current) return;
  if (!around.includes(current)) around = frames;
  opener = document.activeElement;
  if (push) history.pushState({ playing: true }, "", `#${id}`);
  player.hidden = false; document.documentElement.classList.add("playing"); $("gallery").inert = true;
  fill(); touch(); stayAwake(); tick(); $("controls").querySelector("button").focus({ preventScroll: true });
}

function close() {
  if (player.hidden) return;
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  player.hidden = true; $("gallery").inert = false; document.documentElement.classList.remove("playing");
  empty(); clearTimeout(hideTimer); lock?.release().catch(() => {}); lock = null; opener?.focus?.({ preventScroll: true });
}

/** Lets go of the videos: Safari keeps only a few in memory. */
function empty() { track.querySelectorAll("video").forEach((v) => { v.pause(); v.removeAttribute("src"); v.load(); }); track.replaceChildren(); }

function place(element, l) { element.style.objectPosition = `${focusShift(l.focusX, l.ratio, innerWidth / innerHeight) * 100}% 50%`; }

function page(frame, step) {
  const l = look(frame), image = make("img", { src: l.still, alt: "" }); place(image, l);
  const div = make("div", { className: "page" }, image); div.style.transform = `translateX(${step * 100}%)`;
  return div;
}

function fill() {
  empty(); track.style.transition = "none"; track.style.transform = "";
  const near = neighbours(around, current);
  track.append(page(current, 0)); if (near) track.append(page(near[0], -1), page(near[1], 1));
  for (const b of ["previous", "next"]) $("controls").querySelector(`[data-do=${b}]`).hidden = !near;
  $("playing").textContent = current.title; $("broken").hidden = true;
  const l = look(current), video = make("video", { muted: true, loop: true, playsInline: true, autoplay: true, src: l.video });
  video.setAttribute("muted", ""); video.disableRemotePlayback = true; place(video, l);
  video.onplaying = () => video.classList.add("on");
  let tries = 0;
  video.onerror = () => {
    if (!video.isConnected || !video.getAttribute("src")) return;
    // A wallpaper without a web video yet: its small preview is better than nothing.
    if (!tries++ && !current.isOwn) video.src = l.video.replace(/web(-tall)?\.mp4$/, "preview$1.mp4"); else $("broken").hidden = false;
  };
  track.firstChild.append(video); video.play().catch(() => {});
}

function turn(step) {
  const near = neighbours(around, current);
  if (turning || !near) { back(); return; }
  touch(); turning = true;
  const done = () => { turning = false; current = near[step < 0 ? 0 : 1]; history.replaceState(history.state, "", `#${current.id}`); fill(); };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return done();
  track.style.transition = "transform .3s ease-out"; track.style.transform = `translateX(${-step * 100}%)`; setTimeout(done, 310);
}
function back() { track.style.transition = "transform .2s"; track.style.transform = ""; }

/** Shows the controls, and hides them after a while without a touch. */
function touch() { player.classList.remove("quiet"); clearTimeout(hideTimer); hideTimer = setTimeout(() => player.classList.add("quiet"), 4000); }

async function stayAwake() {
  if (player.hidden || document.hidden || !choice.get("keepAwake", true) || !navigator.wakeLock) { if (!choice.get("keepAwake", true)) { lock?.release().catch(() => {}); lock = null; } return; }
  if (lock && !lock.released) return;
  try { lock = await navigator.wakeLock.request("screen"); if (player.hidden) { lock.release(); lock = null; } } catch { lock = null; } // for example in Low Power Mode
}

function tick() {
  const on = choice.get("showClock", false), now = new Date();
  $("clock").hidden = !on; $("controls").querySelector("[data-do=clock]").setAttribute("aria-pressed", on); $("show-clock").checked = on;
  $("clock").children[0].textContent = now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  $("clock").children[1].textContent = now.toLocaleDateString([], { weekday: "long", day: "numeric", month: "long" });
}
setInterval(tick, 1000);

async function saveStill() {
  const video = track.querySelector("video"), name = `${current.title}.jpg`;
  let blob; try { blob = await picture(video); } catch { blob = await (await fetch(look(current).still)).blob(); }
  const file = new File([blob], name, { type: "image/jpeg" });
  if (device !== "device" && navigator.canShare?.({ files: [file] })) return navigator.share({ files: [file] }).catch(() => {}); // has Save Image
  const a = make("a", { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

document.documentElement.dataset.device = device;
const canFill = document.documentElement.requestFullscreen && !isApp;
$("controls").querySelector("[data-do=full]").hidden = !canFill;
const acts = {
  close: () => history.state?.playing ? history.back() : (history.replaceState(null, "", location.pathname), close()),
  previous: () => turn(-1), next: () => turn(1), still: saveStill,
  clock: () => { choice.set("showClock", !choice.get("showClock", false)); tick(); },
  full: () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}),
};
$("controls").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { touch(); acts[b.dataset.do](); } });

let start = null;
player.addEventListener("pointerdown", (e) => { if (!e.target.closest("button") && e.isPrimary) start = { x: e.clientX, t: e.timeStamp, moved: false }; });
player.addEventListener("pointermove", (e) => {
  if (!start) { if (e.pointerType === "mouse") touch(); return; }
  if (turning || !e.isPrimary) return;
  const far = e.clientX - start.x; if (Math.abs(far) > 12) start.moved = true;
  if (start.moved && neighbours(around, current)) { track.style.transition = "none"; track.style.transform = `translateX(${far}px)`; }
});
const lift = (e) => {
  if (!start || !e.isPrimary) return; const far = e.clientX - start.x, speed = Math.abs(far) / (e.timeStamp - start.t + 1), moved = start.moved; start = null;
  if (!moved) { if (player.classList.contains("quiet")) touch(); else { clearTimeout(hideTimer); player.classList.add("quiet"); } }
  else if (e.type === "pointerup" && (Math.abs(far) > Math.min(innerWidth / 3, 150) || (speed > 0.5 && Math.abs(far) > 30))) turn(far < 0 ? 1 : -1); else back();
};
player.addEventListener("pointerup", lift); player.addEventListener("pointercancel", lift);
addEventListener("keydown", (e) => {
  if (player.hidden) return;
  if (e.key === "Escape") acts.close(); else if (e.key === "ArrowLeft") turn(-1); else if (e.key === "ArrowRight") turn(1); else if (e.key === "Tab" || e.key === " ") touch();
});
addEventListener("popstate", () => { const id = decodeURIComponent(location.hash.slice(1)); if (id && frames.some((f) => f.id === id)) play(id, false); else close(); });
let wasUpright = upright();
addEventListener("resize", () => {
  const now = upright(), turned = now !== wasUpright; wasUpright = now;
  if (turned) show();
  if (player.hidden) return;
  if (turned && current.tall) fill(); else track.querySelectorAll("img,video").forEach((e) => { const f = e.closest(".page") === track.firstChild ? current : null; if (f) place(e, look(f)); });
});
document.addEventListener("visibilitychange", () => { stayAwake(); if (!document.hidden && !player.hidden) track.querySelector("video")?.play().catch(() => {}); });

// ---- Settings, the tip and the start

const openDialog = (id) => $(id).showModal();
$("open-settings").onclick = () => openDialog("settings");
$("open-about").onclick = () => { $("settings").close(); openDialog("about"); };
document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); }));
$("version").textContent = VERSION;
$("awake").checked = choice.get("keepAwake", true);
$("awake").onchange = (e) => { choice.set("keepAwake", e.target.checked); stayAwake(); };
$("show-clock").onchange = (e) => { choice.set("showClock", e.target.checked); tick(); };
if (!navigator.wakeLock) { $("awake").checked = false; $("awake").disabled = true; $("awake-note").textContent = "This browser can’t keep the screen on. Change it in your device’s settings instead."; }
$("add").onchange = (e) => { const files = [...e.target.files]; e.target.value = ""; if (files.length) addVideos(files); };

if (!isApp && device !== "device" && !choice.get("tipClosed", false)) {
  $("install-how").textContent = "tap Share, then Add to Home Screen. It opens full screen, with its own icon.";
  $("install").hidden = false;
}
$("install-close").onclick = () => { choice.set("tipClosed", true); $("install").hidden = true; };

navigator.serviceWorker?.register("sw.js", { type: "module" }).catch(() => {});
tick(); await loadOwn(); show(); await loadGallery();
if (location.hash) play(decodeURIComponent(location.hash.slice(1)), false);
addEventListener("online", loadGallery);
