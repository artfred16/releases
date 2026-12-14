import React from 'react'
import { AbsoluteFill, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { INTRO, OUTRO, SHOT, type AppPromo, type Shot } from './apps'

const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", Inter, sans-serif'

const useEnter = (delay = 0) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return spring({ frame: frame - delay, fps, config: { damping: 200 } })
}

/** Fades a scene out over its last frames so scenes cross-fade into each other. */
const useExit = (length: number, fade = 12) => {
  const frame = useCurrentFrame()
  return interpolate(frame, [length - fade, length], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
}

const Backdrop: React.FC<{ app: AppPromo }> = ({ app }) => {
  const frame = useCurrentFrame()
  const x = 70 + Math.sin(frame / 90) * 8
  const y = 30 + Math.cos(frame / 110) * 10
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at ${x}% ${y}%, ${app.accent}38 0%, transparent 45%), radial-gradient(circle at 10% 95%, ${app.accent}22 0%, transparent 40%), ${app.bg}`,
      }}
    />
  )
}

const Intro: React.FC<{ app: AppPromo }> = ({ app }) => {
  const icon = useEnter(0)
  const name = useEnter(8)
  const slogan = useEnter(18)
  const out = useExit(INTRO)
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: out, fontFamily: FONT }}>
      <Img
        src={staticFile(app.icon)}
        style={{ width: 150, height: 150, borderRadius: 36, transform: `scale(${0.6 + 0.4 * icon})`, opacity: icon, boxShadow: '0 24px 60px rgba(0,0,0,.25)' }}
      />
      <div style={{ marginTop: 34, fontSize: 84, fontWeight: 800, letterSpacing: -2.5, color: app.fg, opacity: name, transform: `translateY(${(1 - name) * 30}px)` }}>
        {app.name}
      </div>
      <div style={{ marginTop: 10, fontSize: 36, fontWeight: 600, color: app.accent, opacity: slogan, transform: `translateY(${(1 - slogan) * 20}px)` }}>
        {app.slogan}
      </div>
    </AbsoluteFill>
  )
}

const Caption: React.FC<{ app: AppPromo; shot: Shot; align: 'left' | 'center' }> = ({ app, shot, align }) => {
  const t = useEnter(4)
  const s = useEnter(12)
  return (
    <div style={{ textAlign: align, fontFamily: FONT }}>
      <div style={{ fontSize: align === 'left' ? 72 : 54, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05, color: app.fg, whiteSpace: 'pre-line', opacity: t, transform: `translateY(${(1 - t) * 24}px)` }}>
        {shot.title}
      </div>
      <div style={{ marginTop: align === 'left' ? 22 : 12, fontSize: align === 'left' ? 30 : 26, color: app.muted, maxWidth: align === 'left' ? 640 : undefined, opacity: s, transform: `translateY(${(1 - s) * 16}px)` }}>
        {shot.sub}
      </div>
    </div>
  )
}

const PhoneShot: React.FC<{ app: AppPromo; shot: Shot }> = ({ app, shot }) => {
  const frame = useCurrentFrame()
  const enter = useEnter(0)
  const out = useExit(SHOT)
  const drift = interpolate(frame, [0, SHOT], [0, -14])
  const img = (
    <Img src={staticFile(shot.src)} style={{ height: app.bezel ? 600 : 640, display: 'block', borderRadius: app.bezel ? 34 : 30 }} />
  )
  return (
    <AbsoluteFill style={{ opacity: out, flexDirection: 'row', alignItems: 'center', padding: '0 110px', gap: 70 }}>
      <div style={{ flex: 1 }}>
        <Caption app={app} shot={shot} align="left" />
      </div>
      <div style={{ transform: `translateY(${(1 - enter) * 120 + drift}px) rotate(${(1 - enter) * 4}deg)`, opacity: enter }}>
        {app.bezel ? (
          <div style={{ padding: 12, background: '#0d0f10', borderRadius: 46, boxShadow: '0 30px 80px rgba(0,0,0,.28)' }}>{img}</div>
        ) : (
          <div style={{ borderRadius: 30, boxShadow: '0 30px 80px rgba(0,0,0,.22)' }}>{img}</div>
        )}
      </div>
    </AbsoluteFill>
  )
}

const DesktopShot: React.FC<{ app: AppPromo; shot: Shot }> = ({ app, shot }) => {
  const frame = useCurrentFrame()
  const enter = useEnter(0)
  const out = useExit(SHOT)
  const zoom = interpolate(frame, [0, SHOT], [1, 1.05])
  const tall = shot.src.includes('settings')
  return (
    <AbsoluteFill style={{ opacity: out, alignItems: 'center', paddingTop: 44, gap: 26 }}>
      <Caption app={app} shot={shot} align="center" />
      <div style={{ overflow: 'hidden', borderRadius: 18, boxShadow: '0 30px 90px rgba(0,0,0,.5)', border: '1px solid rgba(255,255,255,.08)', opacity: enter, transform: `translateY(${(1 - enter) * 90}px)` }}>
        <Img src={staticFile(shot.src)} style={{ display: 'block', height: tall ? 470 : 500, transform: `scale(${zoom})`, transformOrigin: '70% 40%' }} />
      </div>
    </AbsoluteFill>
  )
}

const Outro: React.FC<{ app: AppPromo }> = ({ app }) => {
  const a = useEnter(0)
  const b = useEnter(10)
  const c = useEnter(20)
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', fontFamily: FONT, textAlign: 'center' }}>
      <Img src={staticFile(app.icon)} style={{ width: 120, height: 120, borderRadius: 30, opacity: a, transform: `scale(${0.7 + 0.3 * a})` }} />
      <div style={{ marginTop: 28, fontSize: 70, fontWeight: 800, letterSpacing: -2, color: app.fg, opacity: a }}>{app.name}</div>
      <div style={{ marginTop: 26, padding: '16px 34px', borderRadius: 18, background: app.accent, color: app.accentInk, fontSize: 32, fontWeight: 700, opacity: b, transform: `translateY(${(1 - b) * 20}px)` }}>
        {app.platforms}
      </div>
      <div style={{ marginTop: 26, fontSize: 28, color: app.muted, opacity: c }}>artfred16.github.io/releases</div>
    </AbsoluteFill>
  )
}

export const Promo: React.FC<{ app: AppPromo }> = ({ app }) => (
  <AbsoluteFill style={{ overflow: 'hidden' }}>
    <Backdrop app={app} />
    <Sequence durationInFrames={INTRO}>
      <Intro app={app} />
    </Sequence>
    {app.shots.map((shot, i) => (
      <Sequence key={shot.src} from={INTRO + i * SHOT} durationInFrames={SHOT}>
        {app.device === 'phone' ? <PhoneShot app={app} shot={shot} /> : <DesktopShot app={app} shot={shot} />}
      </Sequence>
    ))}
    <Sequence from={INTRO + app.shots.length * SHOT} durationInFrames={OUTRO}>
      <Outro app={app} />
    </Sequence>
  </AbsoluteFill>
)
