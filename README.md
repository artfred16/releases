# Apps by Artfred: releases

Download page and release files for my apps:

| App | What it is | Platforms | Page |
| --- | --- | --- | --- |
| **Whisker Shutter** | Private, on-device photo editor | Android, iPhone and iPad (early beta), and any browser (beta) | [whisker/](whisker/) |
| **Monieover** | Quick plus/minus money lists that add themselves up | Android, iPhone and iPad (web app, or Sideloadly) | [monieover/](monieover/) |
| **Scratchpawd** | Handwritten notes, and writing on PDF and Word files | Android tablets, iPad and iPhone (Sideloadly), and any browser | [scratchpawd/](scratchpawd/) |
| **Satchel** | Clipboard manager with rich previews | macOS, Windows, Linux | [satchel/](satchel/) |
| **Chatabby** | Messenger, WhatsApp, Instagram, Threads, Telegram and Discord accounts side by side, with floating calls | macOS, Windows, Linux | [chatabby/](chatabby/) |
| **Pawnorama** | Live wallpapers with a gallery of painted scenes: city, nature and cats | macOS, Windows, Linux, Android, iPad (early beta) | [pawnorama/](pawnorama/) |
| **Calicroon Web** | Karaoke with a shared queue and phones as remotes | Any browser | [calicroon-web/](calicroon-web/) |
| **Copeecat** | Coffee chats that introduce coworkers in pairs or small groups | Slack, by invitation, with a website for admins | [copeecat/](copeecat/) |
| **Meowdo** | To-dos and reminders in the browser toolbar | Chrome extension (Edge, Brave) | [meowdo/](meowdo/) |
| **Catsnip** | Snip, annotate and OCR screenshots | Chrome extension (Edge, Brave) | [catsnip/](catsnip/) |
| **Tabbyshot** | Screenshots at many viewport sizes in one click | Chrome extension (Edge, Brave) | [tabbyshot/](tabbyshot/) |
| **Pawtluck** | Little games for remote teams, under "Games" on the landing page | Any browser (beta) | [pawtluck/](pawtluck/) |

The site is served with GitHub Pages at **https://artfred16.github.io/releases/**. Each app page has screenshots, features, a download button and a step-by-step install guide (APK sideloading on Android; Gatekeeper, Accessibility, SmartScreen and Wayland on desktop; the Chrome Web Store or Load unpacked for the extensions).

## How it fits together

- The source code lives in each app's own repo. This repo only holds the site and the built files.
- The Chrome extensions install from the Chrome Web Store. Their `.zip` packages are also attached here for manual installs.
- Built files are attached to GitHub Releases in this repo, one release per app version, tagged `<app>-v<version>`, for example `whisker-v1.0.3`.
- Calicroon Web has no files here. It runs on Cloudflare at https://calicroon.pages.dev, and its page links there.
- Copeecat has no files here either. It is a Slack app with a website for admins, on Cloudflare at https://copeecat.pages.dev. Companies add it with an invite link from the owner.
- Pawtluck has no files here. It runs on Cloudflare at https://pawtluck.pages.dev, and its page links there.
- `pawnorama-gallery` is not an app version. It holds the full videos listed in `pawnorama/gallery/index.json`. Never delete it.
- Download buttons link straight to `https://github.com/artfred16/releases/releases/download/<tag>/<file>`.

```
index.html              Landing page with all the apps, and games in a section of their own
whisker/index.html      App pages
whisker/app/            Only forwards to https://whisker-shutter.pages.dev, the web version's home (published from the app's repo, see its CLAUDE.md)
monieover/index.html
monieover/privacy/index.html
scratchpawd/index.html
scratchpawd/app/        The web version, copied from dist/ in the app's repo (see its README). Never edit it here
404.html                Shown for unknown addresses. It also opens Scratchpawd's notebooks before the app has its offline copy, so keep that script
satchel/index.html
chatabby/index.html
pawnorama/index.html    Also holds the online gallery the app reads, in pawnorama/gallery/
pawnorama/web/          The first address of the preview in the browser, now at https://pawnorama.pages.dev. Both use the wallpapers here. Copied from web/ in the app's repo. It plays web.mp4 and web-tall.mp4 in pawnorama/gallery/<id>/
calicroon-web/index.html Links to the live site
copeecat/index.html     Links to the live site
pawtluck/index.html     Links to the live site
meowdo/index.html       Chrome extensions
catsnip/index.html
tabbyshot/index.html
assets/css/site.css     Shared styles (each page sets its own accent color)
assets/site.js          Tabs on the install guides (OS for Whisker Shutter, Satchel, Chatabby, Pawnorama and Scratchpawd, store or .zip for the extensions)
assets/img/<app>/       Icons, feature graphics and screenshots
scripts/publish.sh      Creates a release and uploads build files
```

## Install with one command

The Mac and Windows apps aren't signed by Apple or Microsoft, so a copy downloaded in a browser is warned about the first time it opens. Downloads made from Terminal or PowerShell aren't marked as coming from the internet, so these install without the warning. On Linux there's no warning; the command just saves the steps. Each reads the download link from the app's page, so they need no change when a version is published, and checks the file against GitHub's SHA-256.

```sh
curl -fsSL https://artfred16.github.io/releases/mac/install.sh | bash -s pawnorama          # Mac: pawnorama, satchel, chatabby
powershell -c "& ([scriptblock]::Create((irm https://artfred16.github.io/releases/windows/install.ps1))) pawnorama"   # Windows, in Command Prompt or PowerShell
curl -fsSL https://artfred16.github.io/releases/linux/install.sh | bash -s pawnorama        # Linux: the .deb with apt, else the AppImage in ~/Applications
```

A new app needs a line in the list at the top of `mac/install.sh`, `windows/install.ps1` or `linux/install.sh`, and the "download and install in one step" row (`.dl-cmd`) under its Download button.

## Page navigation and guides

The section bar is made by `assets/site.js` from every `<section id="…" data-nav="Label">` in `<main>`, in page order; "How to use" goes at the far right when the page links to `guide/`. A new section shows up in the bar once it has `id` and `data-nav`. On a page with a colored hero it sits under the hero and, once you scroll past, sticks under the top bar.

Each app has a "How to use" guide at `<app>/guide/index.html`, linked from under its install steps and from its footer. When a version changes what people see or do, update the guide with the app page.

## Publishing a new version

1. Build the app (EAS for the Whisker Shutter and Monieover APKs; `scripts/ipa.sh` in Whisker Shutter's repo for its `.ipa`; a signed local Gradle build for the Scratchpawd APK and `scripts/ipa.sh` in its repo for the `.ipa`; `npm run tauri build` or the Satchel CI for Satchel; Chatabby's and Pawnorama's `RELEASING.md`; `./build.sh` in the extension's repo for the `.zip`).
2. Upload the files:
   ```sh
   scripts/publish.sh whisker 1.0.3 path/to/Whisker-Shutter-1.0.3.apk
   ```
3. Update the version, file names and "What's new" on the app's page, then commit and push. Pages redeploys on its own. Put the new version at the top of "What's new": the page shows the two newest and folds the rest into "Older versions" by itself. On a page whose entries are tagged with platforms, such as Pawnorama's `<h3 data-platform="mac windows linux">`, it keeps the newest entry for each platform instead, so tag new entries there too.

File names the pages expect for the current versions:

| Tag | Files |
| --- | --- |
| `whisker-v1.1.0` | `Whisker-Shutter-1.1.0.apk`, `Whisker-Shutter-1.1.0.ipa` |
| `monieover-v1.2.0` | `Monieover-1.2.0-android.apk`, `Monieover-1.2.0.ipa` (unsigned, for Sideloadly; `scripts/build-ipa.sh` in the app's repo) |
| `scratchpawd-v0.2.0` | `Scratchpawd-0.2.0.apk` |
| `scratchpawd-v0.3.0` | `Scratchpawd-0.3.0.apk`, `Scratchpawd-0.3.0.ipa` (iPad and iPhone, unsigned, for Sideloadly) |
| `scratchpawd-v0.3.3` | `Scratchpawd-0.3.3.apk`, `Scratchpawd-0.3.3.ipa` (iPad and iPhone, unsigned, for Sideloadly) |
| `scratchpawd-v0.3.5` | `Scratchpawd-0.3.5.apk`, `Scratchpawd-0.3.5.ipa` (iPad and iPhone, unsigned, for Sideloadly) |
| `satchel-v0.3.0` | `Satchel_0.3.0_universal.dmg`, `Satchel_0.3.0_x64-setup.exe`, `Satchel_0.3.0_amd64.AppImage`, `Satchel_0.3.0_amd64.deb`, `Satchel.app.tar.gz` |
| `chatabby-v0.1.7` | `Chatabby-0.1.7-mac-universal.dmg`, `Chatabby-0.1.7-win-x64.exe`, `Chatabby-0.1.7-linux-x86_64.AppImage`, `Chatabby-0.1.7-linux-amd64.deb` |
| `pawnorama-v0.2.0` | `Pawnorama-0.2.0-universal.dmg`, `Pawnorama-0.2.0-windows-setup.exe`, `Pawnorama-0.2.0-linux-amd64.deb`, `Pawnorama-0.2.0.apk` |
| `pawnorama-v0.2.1` | `Pawnorama-0.2.1-universal.dmg`, `Pawnorama-0.2.1-windows-setup.exe`, `Pawnorama-0.2.1-linux-amd64.deb`, `Pawnorama-0.2.1.apk`, `Pawnorama-0.2.1.ipa` |
| `pawnorama-v0.3.0` | `Pawnorama-0.3.0-universal.dmg`, `Pawnorama-0.3.0-windows-setup.exe`, `Pawnorama-0.3.0-linux-amd64.deb`, `Pawnorama-0.3.0-linux-x86_64.rpm`, `Pawnorama-0.3.0-linux-x86_64.pkg.tar.zst`, `Pawnorama-0.3.0.apk`, `Pawnorama-0.3.0.ipa` |
| `meowdo-v1.3.0` | `meowdo-v1.3.0.zip` |
| `catsnip-v1.3.0` | `catsnip-v1.3.0.zip` |
| `tabbyshot-v1.3.0` | `tabbyshot-v1.3.0.zip` |

For an extension, also update the Chrome Web Store version on its page. The store itself is updated from the extension's own repo.

## Promo videos

Each app page opens with a short promo (`assets/video/<app>.mp4`, 1280×720, about 1 MB, plus a `.jpg` poster), on the right of the colored hero. The hero (`.hero.band`) uses the app's two colors from its portfolio entry, set as `--hero-from` and `--hero-to` on `<body>`. The guides use the same band, in one column with no video. The landing page's band uses the colors of the Artfred "A" mark.

Every page has link preview tags (`og:` and `twitter:card`) under its description, so chat apps and social sites show the right picture: the app's `feature.jpg` on its page and guide, and `assets/img/artfred/share.jpg` (1200×630) on the landing page. After changing a picture, raise its `?v=` in those tags, because chat apps keep old previews. The top bar's logo is `assets/img/artfred/mark-blink.svg`, with the portfolio's blinking cursor; `mark.svg` is the still one for favicons. They are made with [Remotion](https://www.remotion.dev) in [promo/](promo/), built from the same screenshots the pages use.

```sh
cd promo
npm install
npm run studio            # preview and tweak in the browser
npm run render            # render all the videos and posters
npm run render -- satchel # just one
```

The Calicroon Web, Copeecat and extension promos (Meowdo, Catsnip, Tabbyshot) render at about 2 MB, so after rendering they were re-encoded to about 1 MB with `ffmpeg -i in.mp4 -c:v libx264 -crf 27 -preset slow -pix_fmt yuv420p -movflags +faststart -an out.mp4`.

Captions, colors and which screenshots appear are set in `promo/src/apps.ts`; the animation is in `promo/src/Promo.tsx`. Remotion is free for individuals and companies of up to three people.

## Screenshots

Phone screenshots come from each app's store folder. The Scratchpawd shots are the real app in an Android tablet emulator with sample notes. The Satchel shots are the real Svelte UI rendered in a browser with sample clipboard items on a mock desktop. The Chatabby shots are the real interface with sample chats and drawn profile pictures (`npm run demo` in its repo, last made for 0.1.7), placed on its teal gradient at 1.27 times the window size, with the chat page put in the empty part of `ui-chats.png` and the Mac window buttons drawn on. Its floating call is the real small window during a test call between two drawn people, placed above a drawn document. Make `05-work-hours.jpg` in the evening or at a weekend, when the sample account is quiet and shows its moon. The Pawnorama shots are the real window drawn by the app's own code, placed on its wallpapers with a sample menu bar. The Android ones are plain screenshots from an emulator, the Windows and Linux ones from Windows 11 and Ubuntu 26.04 in virtual machines, and the browser preview's from its own test (`tools/web-try.mjs`). The Calicroon Web shots are the live site in Chrome with sample songs and a sample video, placed on its purple gradient. The Copeecat shots are the real dashboard from `npm run dev` in its repo, with sample people, on its orange gradient; its message picture is an illustration with the bot's real text. The Pawtluck shots are the live site in Chromium with made-up names, on its purple gradient.

The extension shots are 1600×1000 with no captions, since the pages and promos add their own. Meowdo and Catsnip are rendered from the mockups in each repo's `promo/` folder with the headline hidden. Tabbyshot's are the raw captures in its `promo-src/` folder, placed on its indigo gradient. Icons are 512px renders of each repo's `icons/icon.svg` in headless Chrome.
