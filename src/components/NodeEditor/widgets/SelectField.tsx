interface Option {
  value: string
  label: string
}

interface Props {
  label: string
  value: string
  options: Option[]
  onChange: (v: string) => void
}

export function SelectField({ label, value, options, onChange }: Props) {
  return (
    <label className="flex items-center justify-between gap-2 rounded bg-black/25 px-2 py-1 text-[11px] text-neutral-200">
      <span className="truncate text-neutral-400">{label}</span>
      <select
        className="nodrag max-w-[7.5rem] shrink-0 bg-neutral-800 text-right text-neutral-100 outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}
