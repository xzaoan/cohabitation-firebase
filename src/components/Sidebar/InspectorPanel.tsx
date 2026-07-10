import { NODE_DEF_MAP } from '../../nodeDefs'
import { useGraphStore } from '../../state/store'

export function InspectorPanel() {
  const selectedNodeId = useGraphStore((s) => s.selectedNodeId)
  const nodes = useGraphStore((s) => s.nodes)
  const deleteNode = useGraphStore((s) => s.deleteNode)
  const node = nodes.find((n) => n.id === selectedNodeId)

  if (!node) {
    return (
      <div className="flex h-full flex-col gap-2 overflow-y-auto p-3 text-neutral-400">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-400">節點說明</h2>
        <p className="text-xs leading-relaxed">
          點選節點編輯器中的任一節點，這裡會顯示它的用途與每個參數的教學說明。
        </p>
      </div>
    )
  }

  const def = NODE_DEF_MAP[node.data.typeId]

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-3 text-neutral-200">
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-sm font-semibold text-neutral-100">{def.label}</h2>
        {def.id !== 'materialOutput' && (
          <button
            onClick={() => deleteNode(node.id)}
            className="rounded border border-red-500/30 bg-red-950/40 px-2 py-0.5 text-[10px] text-red-300 hover:bg-red-900/60"
          >
            刪除
          </button>
        )}
      </div>
      <p className="text-xs leading-relaxed text-neutral-400">{def.description}</p>

      {(def.inputs.length > 0 || def.params.length > 0 || def.outputs.length > 0) && (
        <div className="flex flex-col gap-2 border-t border-white/10 pt-2">
          <h3 className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">插槽 / 參數</h3>
          {[...def.outputs, ...def.params, ...def.inputs].map((f) => {
            const doc = def.fieldDocs?.[f.id]
            if (!doc) return null
            return (
              <div key={f.id} className="text-xs">
                <div className="font-medium text-neutral-200">{f.label}</div>
                <div className="text-neutral-500">{doc}</div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
