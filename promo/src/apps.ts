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
    id: 'scratchpawd',
    name: 'Scratchpawd',
    slogan: 'Handwritten notes, every feature free',
    icon: 'scratchpawd/icon.png',
    device: 'desktop',
    bezel: false,
    bg: '#17260A',
    fg: '#F6FAEC',
    muted: '#BFD0A6',
    accent: '#FFCF3F',
    accentInk: '#17260A',
    platforms: 'Free for Android, iPad and browser',
    shots: [
      { src: 'scratchpawd/01-notes.jpg', title: 'Write it your way', sub: 'Pens, highlighter, shapes and layers.' },
      { src: 'scratchpawd/02-worksheet.jpg', title: 'Write on PDF and Word', sub: 'Open the worksheet and answer right on it.' },
      { src: 'scratchpawd/05-text.jpg', title: 'Handwriting into text', sub: 'Search what you wrote, or turn it into typing.' },
      { src: 'scratchpawd/03-library.jpg', title: 'A place for everything', sub: 'Folders, covers and paper for every subject.' },
      { src: 'scratchpawd/06-export.jpg', title: 'Take it anywhere', sub: 'Print it, or export as PDF, pictures or text.' },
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
  {
    id: 'chatabby',
    name: 'Chatabby',
    slogan: 'All your chats and calls, one cozy app.',
    icon: 'chatabby/icon.png',
    device: 'desktop',
    bezel: false,
    bg: '#0B3B45',
    fg: '#EAF7F7',
    muted: '#9CC3C9',
    accent: '#FFCF3F',
    accentInk: '#0B3B45',
    platforms: 'Free for Mac, Windows and Linux',
    shots: [
      { src: 'chatabby/01-accounts.jpg', title: 'Every account, one window', sub: 'Side by side, each signed in separately.' },
      { src: 'chatabby/04-services.jpg', title: 'New: four more services', sub: 'Instagram, Threads, Telegram and Discord.' },
      { src: 'chatabby/02-floating.jpg', title: 'Calls that float', sub: 'Look away and the call shrinks to a corner.' },
      { src: 'chatabby/03-settings.jpg', title: 'Switch devices mid-call', sub: 'Camera, mic and speaker, whenever you like.' },
    ],
  },
  {
    id: 'pawnorama',
    name: 'Pawnorama',
    slogan: 'Your desktop, alive.',
    icon: 'pawnorama/icon.png',
    device: 'desktop',
    bezel: false,
    bg: '#3A0B24',
    fg: '#FFF1F6',
    muted: '#DDB0C4',
    accent: '#FFCF3F',
    accentInk: '#3A0B24',
    platforms: 'Free for Mac, Windows, Linux and Android',
    shots: [
      { src: 'pawnorama/01-desktop.jpg', title: 'Wallpapers that move', sub: 'Painted scenes: city, nature and cozy cats.' },
      { src: 'pawnorama/04-fireside.jpg', title: 'Always behind your icons', sub: 'It pauses when a window covers your desktop.' },
      { src: 'pawnorama/07-windows.jpg', title: 'On Windows', sub: 'The same gallery, behind your icons and taskbar.' },
      { src: 'pawnorama/09-linux.jpg', title: 'Now on Linux', sub: 'Ubuntu, Mint and Debian, behind your icons.' },
      { src: 'pawnorama/05-android.jpg', title: 'And on Android', sub: 'Live wallpapers for tablets and phones.' },
      { src: 'pawnorama/02-gallery.jpg', title: 'New ones keep coming', sub: 'They show up in the Gallery without an app update.' },
      { src: 'pawnorama/03-galleries.jpg', title: 'Share your own gallery', sub: 'Or use your own videos, GIFs and web pages.' },
    ],
  },
  {
    id: 'calicroon-web',
    name: 'Calicroon Web',
    slogan: 'Everyone gets a turn.',
    icon: 'calicroon-web/icon.png',
    device: 'desktop',
    bezel: false,
    bg: '#1D0730',
    fg: '#FFFAF3',
    muted: '#D9C2E8',
    accent: '#FFD93F',
    accentInk: '#3B0A33',
    platforms: 'Free in your browser',
    shots: [
      { src: 'calicroon-web/01-search.jpg', title: 'Search while you sing', sub: 'Find the next song without stopping this one.' },
      { src: 'calicroon-web/02-phones.jpg', title: 'Every phone is a remote', sub: 'Scan the code and add your song. Nothing to install.' },
      { src: 'calicroon-web/03-suggestions.jpg', title: 'Just start typing', sub: 'Songs and singers show up as you go.' },
      { src: 'calicroon-web/05-colors.jpg', title: 'Pick your colors', sub: 'Five themes, on the big screen and on every phone.' },
    ],
  },
  {
    id: 'copeecat',
    name: 'Copeecat',
    slogan: 'Coffee chats for your team, paired up in Slack.',
    icon: 'copeecat/icon.png',
    device: 'desktop',
    bezel: false,
    bg: '#2A130A',
    fg: '#FFF6EE',
    muted: '#DDBCA6',
    accent: '#F2A873',
    accentInk: '#2A130A',
    platforms: 'Free for Slack · By invitation',
    shots: [
      { src: 'copeecat/01-message.jpg', title: 'Two coworkers, one coffee', sub: 'Everyone gets a message with a question to start with.' },
      { src: 'copeecat/04-groupings.jpg', title: 'Pairs, groups or everyone', sub: 'Each with its own name, channel and schedule.' },
      { src: 'copeecat/02-pairs.jpg', title: 'Check it before it goes out', sub: 'Swap two people, match everyone again, or just approve.' },
      { src: 'copeecat/03-history.jpg', title: 'It remembers who met', sub: 'Every round is kept, so it can avoid repeats.' },
      { src: 'copeecat/07-insights.jpg', title: 'New: see how it\'s going', sub: 'How many chats met, round by round.' },
    ],
  },
  {
    id: 'meowdo',
    name: 'Meowdo',
    slogan: 'Your to-dos, one click away.',
    icon: 'meowdo/icon.png',
    device: 'desktop',
    bezel: false,
    bg: '#0C1838',
    fg: '#EEF3FF',
    muted: '#A5B6DD',
    accent: '#4F8FF7',
    accentInk: '#FFFFFF',
    platforms: 'Free for Chrome · Edge · Brave',
    shots: [
      { src: 'meowdo/01-overview.jpg', title: 'Type it. Check it off.', sub: 'The toolbar badge shows how many tasks are left.' },
      { src: 'meowdo/02-reminders.jpg', title: 'Reminders that reach you', sub: 'A notification, an on-screen alert and a chime.' },
      { src: 'meowdo/03-organize.jpg', title: 'Lists for everything', sub: 'Work, Home, Shopping. Filter by Active or Done.' },
      { src: 'meowdo/04-repeat.jpg', title: 'New: repeating reminders', sub: 'Every day, on weekdays or every week.' },
    ],
  },
  {
    id: 'catsnip',
    name: 'Catsnip',
    slogan: 'Snip it. Mark it. Grab the text.',
    icon: 'catsnip/icon.png',
    device: 'desktop',
    bezel: false,
    bg: '#0B1530',
    fg: '#EEF2FF',
    muted: '#A3B3D6',
    accent: '#FFCF3F',
    accentInk: '#1A1606',
    platforms: 'Free for Chrome · Edge · Brave',
    shots: [
      { src: 'catsnip/01-region.jpg', title: 'Snip any region', sub: 'Drag a box, or take the visible area or the full page.' },
      { src: 'catsnip/02-annotate.jpg', title: 'Mark it up', sub: 'Arrows, shapes, text, blur and numbered steps.' },
      { src: 'catsnip/03-frame.jpg', title: 'Make it look great', sub: 'Rounded corners and a soft shadow on any background.' },
      { src: 'catsnip/04-grabtext.jpg', title: 'Grab the text', sub: 'Select and copy straight off the image. OCR runs offline.' },
      { src: 'catsnip/05-desktop.jpg', title: 'Outside the browser too', sub: 'Capture any screen or app window.' },
    ],
  },
  {
    id: 'tabbyshot',
    name: 'Tabbyshot',
    slogan: 'Every screen size, one click.',
    icon: 'tabbyshot/icon.png',
    device: 'desktop',
    bezel: false,
    bg: '#14123A',
    fg: '#EEEEFF',
    muted: '#ABA9DA',
    accent: '#F59E0B',
    accentInk: '#1C1204',
    platforms: 'Free for Chrome · Edge · Brave',
    shots: [
      { src: 'tabbyshot/01-popup.jpg', title: 'Pick your screens', sub: 'iPhone, Pixel, iPad, laptop, Full HD or your own sizes.' },
      { src: 'tabbyshot/02-viewports.jpg', title: 'Light, dark, full page', sub: 'Force the color scheme. PNG or JPEG.' },
      { src: 'tabbyshot/03-capturing.jpg', title: 'One click shoots them all', sub: 'Every size rendered and captured in turn.' },
      { src: 'tabbyshot/04-results.jpg', title: 'Review, rename, export', sub: 'Save as images, a ZIP or one PDF.' },
    ],
  },
]

export const FPS = 30
export const INTRO = 75
export const SHOT = 90
export const OUTRO = 105
export const durationOf = (a: AppPromo) => INTRO + a.shots.length * SHOT + OUTRO
