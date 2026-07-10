import { CATEGORIES, NODE_DEFS } from '../../nodeDefs'
import { useGraphStore } from '../../state/store'

export function AddNodePanel() {
  const addNode = useGraphStore((s) => s.addNode)
  const nodeCount = useGraphStore((s) => s.nodes.length)

  const handleAdd = (typeId: string) => {
    const col = nodeCount % 4
    const row = Math.floor(nodeCount / 4)
    addNode(typeId, { x: 40 + col * 40, y: 40 + row * 60 })
  }

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-3 text-neutral-200">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">新增節點</h2>
      {CATEGORIES.map((cat) => (
        <div key={cat} className="flex flex-col gap-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">{cat}</div>
          {NODE_DEFS.filter((d) => d.category === cat).map((d) => (
            <button
              key={d.id}
              onClick={() => handleAdd(d.id)}
              className="rounded border border-white/10 bg-neutral-800/70 px-2.5 py-1.5 text-left text-xs text-neutral-100 transition hover:border-orange-400/60 hover:bg-neutral-700"
              title={d.description}
            >
              {d.label}
            </button>
          ))}
        </div>
      ))}
    </div>
  )
}
