import { useRef, useState } from 'react'
import type { ColorRampStop } from '../../../nodeDefs/types'

interface Props {
  value: ColorRampStop[]
  onChange: (v: ColorRampStop[]) => void
}

function toHex(v: [number, number, number]): string {
  const c = (n: number) =>
    Math.round(Math.min(1, Math.max(0, n)) * 255)
      .toString(16)
      .padStart(2, '0')
  return `#${c(v[0])}${c(v[1])}${c(v[2])}`
}

function fromHex(hex: string): [number, number, number] {
  return [
    parseInt(hex.slice(1, 3), 16) / 255,
    parseInt(hex.slice(3, 5), 16) / 255,
    parseInt(hex.slice(5, 7), 16) / 255,
  ]
}

function gradientCss(stops: ColorRampStop[]): string {
  const sorted = [...stops].sort((a, b) => a.position - b.position)
  const parts = sorted.map(
    (s) => `rgb(${s.color.map((c) => Math.round(c * 255)).join(',')}) ${s.position * 100}%`,
  )
  return `linear-gradient(to right, ${parts.join(', ')})`
}

export function ColorRampField({ value, onChange }: Props) {
  const stops = value.length ? value : [{ position: 0, color: [0, 0, 0] as [number, number, number] }, { position: 1, color: [1, 1, 1] as [number, number, number] }]
  const [selected, setSelected] = useState(0)
  const sel = Math.min(selected, stops.length - 1)
  const barRef = useRef<HTMLDivElement>(null)

  const updateStop = (i: number, patch: Partial<ColorRampStop>) => {
    onChange(stops.map((s, idx) => (idx === i ? { ...s, ...patch } : s)))
  }

  const addStopAt = (position: number) => {
    const next = [...stops, { position, color: [1, 1, 1] as [number, number, number] }]
    onChange(next)
    setSelected(next.length - 1)
  }

  const removeSelected = () => {
    if (stops.length <= 2) return
    onChange(stops.filter((_, idx) => idx !== sel))
    setSelected(0)
  }

  const dragStop = (i: number) => (e: React.PointerEvent) => {
    e.stopPropagation()
    setSelected(i)
    const rect = barRef.current?.getBoundingClientRect()
    if (!rect) return
    const move = (ev: PointerEvent) => {
      const x = Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width))
      updateStop(i, { position: Math.round(x * 1000) / 1000 })
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }

  return (
    <div className="nodrag flex flex-col gap-2 rounded bg-black/25 p-2 text-[11px] text-neutral-200">
      <div
        ref={barRef}
        className="relative h-4 w-full cursor-copy rounded border border-black/40"
        style={{ background: gradientCss(stops) }}
        onDoubleClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          addStopAt(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)))
        }}
        title="雙擊新增色標"
      >
        {stops.map((s, i) => (
          <div
            key={i}
            onPointerDown={dragStop(i)}
            className={`absolute top-full mt-0.5 h-2.5 w-2.5 -translate-x-1/2 rotate-45 cursor-ew-resize border ${
              i === sel ? 'border-white bg-white' : 'border-neutral-400 bg-neutral-600'
            }`}
            style={{ left: `${s.position * 100}%` }}
          />
        ))}
      </div>
      <div className="flex items-center gap-1.5">
        <button
          className="rounded bg-neutral-700 px-1.5 leading-5 text-neutral-100 hover:bg-neutral-600"
          onClick={() => addStopAt(0.5)}
        >
          +
        </button>
        <button
          className="rounded bg-neutral-700 px-1.5 leading-5 text-neutral-100 hover:bg-neutral-600 disabled:opacity-30"
          onClick={removeSelected}
          disabled={stops.length <= 2}
        >
          −
        </button>
        <input
          type="number"
          min={0}
          max={1}
          step={0.01}
          className="w-14 bg-transparent text-right outline-none"
          value={stops[sel].position}
          onChange={(e) => updateStop(sel, { position: Math.min(1, Math.max(0, parseFloat(e.target.value) || 0)) })}
        />
        <input
          type="color"
          className="h-5 w-9 cursor-pointer rounded border border-black/40 bg-transparent p-0"
          value={toHex(stops[sel].color)}
          onChange={(e) => updateStop(sel, { color: fromHex(e.target.value) })}
        />
      </div>
    </div>
  )
}
