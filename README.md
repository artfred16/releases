# Apps by Artfred: releases

Download page and release files for my apps:

| App | What it is | Platforms | Page |
| --- | --- | --- | --- |
| **Whisker Shutter** | Private, on-device photo editor | Android (iOS soon) | [whisker/](whisker/) |
| **Monieover** | Quick plus/minus money lists that add themselves up | Android | [monieover/](monieover/) |
| **Satchel** | Clipboard manager with rich previews | macOS, Windows, Linux | [satchel/](satchel/) |

The site is served with GitHub Pages at **https://artfred16.github.io/releases/**. Each app page has screenshots, features, a download button and a step-by-step install guide (APK sideloading on Android; Gatekeeper, Accessibility, SmartScreen and Wayland on desktop).

## How it fits together

- The source code lives in each app's own repo. This repo only holds the site and the built files.
- Built files are attached to GitHub Releases in this repo, one release per app version, tagged `<app>-v<version>`, for example `whisker-v1.0.1`.
- Download buttons link straight to `https://github.com/artfred16/releases/releases/download/<tag>/<file>`.

```
index.html              Landing page with the three apps
whisker/index.html      App pages
monieover/index.html
satchel/index.html
assets/css/site.css     Shared styles (each page sets its own accent color)
assets/site.js          OS tabs on the Satchel install guide
assets/img/<app>/       Icons, feature graphics and screenshots
scripts/publish.sh      Creates a release and uploads build files
```

## Publishing a new version

1. Build the app (EAS for the Android APKs; `npm run tauri build` or the Satchel CI for desktop).
2. Upload the files:
   ```sh
   scripts/publish.sh whisker 1.0.2 path/to/Whisker-Shutter-1.0.2.apk
   ```
3. Update the version, file names and "What's new" on the app's page, then commit and push. Pages redeploys on its own.

File names the pages expect for the current versions:

| Tag | Files |
| --- | --- |
| `whisker-v1.0.1` | `Whisker-Shutter-1.0.1.apk` |
| `monieover-v1.0.0-preview.1` | `Monieover-1.0.0-preview.1.apk` |
| `satchel-v0.1.0` | `Satchel_0.1.0_universal.dmg`, `Satchel_0.1.0_x64-setup.exe`, `Satchel_0.1.0_amd64.AppImage`, `Satchel_0.1.0_amd64.deb` |

## Promo videos

Each app page opens with a short promo (`assets/video/<app>.mp4`, 1280×720, about 1 MB, plus a `.jpg` poster). They are made with [Remotion](https://www.remotion.dev) in [promo/](promo/), built from the same screenshots the pages use.

```sh
cd promo
npm install
npm run studio            # preview and tweak in the browser
npm run render            # render all three videos and posters
npm run render -- satchel # just one
```

Captions, colors and which screenshots appear are set in `promo/src/apps.ts`; the animation is in `promo/src/Promo.tsx`. Remotion is free for individuals and companies of up to three people.

## Screenshots

Phone screenshots come from each app's store folder. The Satchel shots are the real Svelte UI rendered in a browser with sample clipboard items on a mock desktop.
