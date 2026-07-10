interface Props {
  label: string
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
  step?: number
}

export function NumberField({ label, value, onChange, min, max, step = 0.01 }: Props) {
  return (
    <label className="flex items-center justify-between gap-2 rounded bg-black/25 px-2 py-1 text-[11px] text-neutral-200">
      <span className="truncate text-neutral-400">{label}</span>
      <input
        type="number"
        className="nodrag w-16 shrink-0 bg-transparent text-right text-neutral-100 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
        value={Number.isFinite(value) ? value : 0}
        min={min}
        max={max}
        step={step}
        onChange={(e) => {
          const v = parseFloat(e.target.value)
          onChange(Number.isFinite(v) ? v : 0)
        }}
      />
    </label>
  )
}
