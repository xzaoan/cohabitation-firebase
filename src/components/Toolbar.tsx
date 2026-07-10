import { PRESETS } from '../presets'
import { useGraphStore, type MeshShape } from '../state/store'

const SHAPES: { id: MeshShape; label: string }[] = [
  { id: 'sphere', label: '球體' },
  { id: 'cube', label: '立方體' },
  { id: 'torus', label: '環結' },
  { id: 'plane', label: '平面' },
]

export function Toolbar() {
  const meshShape = useGraphStore((s) => s.meshShape)
  const setMeshShape = useGraphStore((s) => s.setMeshShape)
  const loadPreset = useGraphStore((s) => s.loadPreset)

  return (
    <div className="flex h-11 shrink-0 items-center justify-between gap-4 border-b border-black/60 bg-[#232326] px-3 text-sm text-neutral-200">
      <div className="flex items-center gap-2">
        <span className="font-semibold text-orange-400">Shader Lab</span>
        <span className="hidden text-xs text-neutral-500 sm:inline">Blender 節點式材質學習系統</span>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1">
          <span className="mr-1 text-xs text-neutral-500">範例：</span>
          {PRESETS.map((p) => (
            <button
              key={p.id}
              title={p.description}
              onClick={() => loadPreset(p)}
              className="rounded border border-white/10 bg-neutral-800 px-2 py-1 text-xs hover:border-orange-400/60 hover:bg-neutral-700"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 border-l border-white/10 pl-3">
          <span className="mr-1 text-xs text-neutral-500">預覽物件：</span>
          {SHAPES.map((s) => (
            <button
              key={s.id}
              onClick={() => setMeshShape(s.id)}
              className={`rounded border px-2 py-1 text-xs ${
                meshShape === s.id
                  ? 'border-orange-400 bg-orange-500/20 text-orange-300'
                  : 'border-white/10 bg-neutral-800 hover:bg-neutral-700'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
