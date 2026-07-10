interface Props {
  label: string
  value: [number, number, number]
  onChange: (v: [number, number, number]) => void
}

function toHex(v: [number, number, number]): string {
  const c = (n: number) =>
    Math.round(Math.min(1, Math.max(0, n)) * 255)
      .toString(16)
      .padStart(2, '0')
  return `#${c(v[0])}${c(v[1])}${c(v[2])}`
}

function fromHex(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255
  const g = parseInt(hex.slice(3, 5), 16) / 255
  const b = parseInt(hex.slice(5, 7), 16) / 255
  return [r, g, b]
}

export function ColorField({ label, value, onChange }: Props) {
  return (
    <label className="flex items-center justify-between gap-2 rounded bg-black/25 px-2 py-1 text-[11px] text-neutral-200">
      <span className="truncate text-neutral-400">{label}</span>
      <input
        type="color"
        className="nodrag h-5 w-9 shrink-0 cursor-pointer rounded border border-black/40 bg-transparent p-0"
        value={toHex(value)}
        onChange={(e) => onChange(fromHex(e.target.value))}
      />
    </label>
  )
}
