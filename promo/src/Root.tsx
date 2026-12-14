import React from 'react'
import { Composition } from 'remotion'
import { APPS, FPS, durationOf } from './apps'
import { Promo } from './Promo'

export const Root: React.FC = () => (
  <>
    {APPS.map((app) => (
      <Composition key={app.id} id={app.id} component={Promo} defaultProps={{ app }} durationInFrames={durationOf(app)} fps={FPS} width={1280} height={720} />
    ))}
  </>
)
