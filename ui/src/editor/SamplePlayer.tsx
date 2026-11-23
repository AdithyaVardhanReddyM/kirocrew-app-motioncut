import { useRef, useState } from 'react'
import type { Ratio } from '../model/types'
import { Preview, type PlayerHandle } from './Preview'

/** The editor's preview with its own play state and no note tools (style sample, chat tab). */
export function SamplePlayer({ src, ratio = '16:9', startAt = 0 }: { src: string; ratio?: Ratio; startAt?: number }) {
  const player = useRef<PlayerHandle>(null)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [length, setLength] = useState(0)
  return (
    <Preview ref={player} src={src} ratio={ratio} guide={ratio} time={time} length={length} playing={playing}
      notes={[]} draft={null} tool="none" tools={false} onTool={() => undefined}
      onTime={setTime} onPlaying={setPlaying} onDuration={setLength} onPin={() => undefined} onNote={() => undefined} startAt={startAt} />
  )
}
