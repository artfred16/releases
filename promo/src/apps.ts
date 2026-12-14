// What each promo shows. Images are paths inside ../assets/img (the Remotion public dir).
export type Shot = { src: string; title: string; sub: string }

export type AppPromo = {
  id: string
  name: string
  slogan: string
  icon: string
  /** 'phone': tall screenshots beside a caption. 'desktop': wide screenshots under a caption. */
  device: 'phone' | 'desktop'
  /** Draw a phone bezel around the screenshot (off when the screenshot already has one). */
  bezel: boolean
  bg: string
  fg: string
  muted: string
  accent: string
  accentInk: string
  platforms: string
  shots: Shot[]
}

export const APPS: AppPromo[] = [
  {
    id: 'whisker',
    name: 'Whisker Shutter',
    slogan: 'Snap it. Tweak it. Keep it yours.',
    icon: 'whisker/icon.png',
    device: 'phone',
    bezel: false,
    bg: '#F4EDDF',
    fg: '#2B2117',
    muted: '#6E6152',
    accent: '#E08A1E',
    accentInk: '#1B1B1F',
    platforms: 'Free for Android',
    shots: [
      { src: 'whisker/01-home.jpg', title: 'Five tools.\nZero uploads.', sub: 'Every edit happens on your phone.' },
      { src: 'whisker/02-crop.jpg', title: 'Crop & rotate', sub: '1:1, 4:5, 16:9 and more, plus rotate and flip.' },
      { src: 'whisker/03-color.jpg', title: 'Fix the colors', sub: 'Brightness, contrast, warmth and one-tap looks.' },
      { src: 'whisker/04-blur.jpg', title: 'Hide what’s private', sub: 'Blur or pixelate faces, addresses and card numbers.' },
      { src: 'whisker/05-text.jpg', title: 'Add your mark', sub: 'Text or logo watermarks, anywhere on the photo.' },
      { src: 'whisker/06-resize.jpg', title: 'Convert & resize', sub: 'HEIC in. JPG, PNG, WEBP or BMP out.' },
    ],
  },
  {
    id: 'monieover',
    name: 'Monieover',
    slogan: 'Plus, minus, monieover.',
    icon: 'monieover/icon.png',
    device: 'phone',
    bezel: true,
    bg: '#E8F5EE',
    fg: '#0B3326',
    muted: '#3E6656',
    accent: '#1F9D6B',
    accentInk: '#FFFFFF',
    platforms: 'Free for Android',
    shots: [
      { src: 'monieover/02-sheet.jpg', title: 'Type it.\nIt adds up.', sub: 'Money in, money out, and what’s left over.' },
      { src: 'monieover/01-home.jpg', title: 'A sheet for\neverything', sub: 'Budgets, lending, trips. Folders and tags keep them tidy.' },
      { src: 'monieover/04-home-dark.jpg', title: 'Saves by itself', sub: 'Every change is kept. Light and dark mode.' },
      { src: 'monieover/05-sheet-dark.jpg', title: 'Yours alone', sub: 'No account. No ads. It all stays on your phone.' },
    ],
  },
  {
    id: 'satchel',
    name: 'Satchel',
    slogan: 'Everything you copy, one shortcut away.',
    icon: 'satchel/icon.png',
    device: 'desktop',
    bezel: false,
    bg: '#121226',
    fg: '#ECECF6',
    muted: '#A0A3C4',
    accent: '#5B6CFF',
    accentInk: '#FFFFFF',
    platforms: 'Free for macOS · Windows · Linux',
    shots: [
      { src: 'satchel/01-panel.jpg', title: 'Press ⌘⇧V', sub: 'Your clipboard history, with real previews.' },
      { src: 'satchel/02-compact.jpg', title: 'Find it. Paste it.', sub: 'Search, filters, pins and quick paste with ⌘1–9.' },
      { src: 'satchel/03-settings.jpg', title: 'Make it yours', sub: 'Any side of the screen. Ignore apps. No telemetry.' },
    ],
  },
]

export const FPS = 30
export const INTRO = 75
export const SHOT = 90
export const OUTRO = 105
export const durationOf = (a: AppPromo) => INTRO + a.shots.length * SHOT + OUTRO
