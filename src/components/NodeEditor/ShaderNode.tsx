import { Handle, Position, type Node, type NodeProps } from '@xyflow/react'
import { useMemo } from 'react'
import { NODE_DEF_MAP, SOCKET_COLORS, type ColorRampStop, type NodeInstanceData } from '../../nodeDefs'
import { INPUT_HANDLE_PREFIX, OUTPUT_HANDLE_PREFIX } from '../../compiler/compileGraph'
import { useGraphStore } from '../../state/store'
import { NumberField } from './widgets/NumberField'
import { ColorField } from './widgets/ColorField'
import { SelectField } from './widgets/SelectField'
import { ColorRampField } from './widgets/ColorRampField'

const CATEGORY_COLOR: Record<string, string> = {
  Input: '#2f5872',
  Texture: '#5b3a86',
  Converter: '#2f6f6f',
  Color: '#7a7a2f',
  Shader: '#3a7a3a',
  Output: '#7a3a3a',
}

export function ShaderNode({ id, data, selected }: NodeProps<Node<NodeInstanceData>>) {
  const def = NODE_DEF_MAP[data.typeId]
  const edges = useGraphStore((s) => s.edges)
  const updateNodeValue = useGraphStore((s) => s.updateNodeValue)

  const connectedInputs = useMemo(() => {
    const set = new Set<string>()
    for (const e of edges) {
      if (e.target === id && e.targetHandle) set.add(e.targetHandle.slice(INPUT_HANDLE_PREFIX.length))
    }
    return set
  }, [edges, id])

  if (!def) return null
  const headerColor = CATEGORY_COLOR[def.category] ?? '#444'

  return (
    <div
      className={`w-64 rounded-md border bg-neutral-900/95 text-neutral-100 shadow-lg backdrop-blur-sm ${
        selected ? 'border-orange-400 ring-1 ring-orange-400' : 'border-black/60'
      }`}
    >
      <div
        className="rounded-t-md px-3 py-1.5 text-[12px] font-semibold tracking-wide"
        style={{ background: headerColor }}
      >
        {def.label}
      </div>

      <div className="flex flex-col gap-1.5 py-2">
        {def.outputs.length > 0 && (
          <div className="flex flex-col gap-1">
            {def.outputs.map((o) => (
              <div key={o.id} className="relative flex items-center justify-end px-3 py-0.5 text-[11px]">
                <span className="text-neutral-300">{o.label}</span>
                <Handle
                  type="source"
                  position={Position.Right}
                  id={`${OUTPUT_HANDLE_PREFIX}${o.id}`}
                  style={{ background: SOCKET_COLORS[o.type], width: 10, height: 10, right: -6, border: '1px solid rgba(0,0,0,0.5)' }}
                />
              </div>
            ))}
          </div>
        )}

        {def.params.length > 0 && (
          <div className="flex flex-col gap-1.5 border-t border-white/5 px-3 pt-1.5">
            {def.params.map((p) => {
              const val = data.values[p.id]
              if (p.widget === 'select') {
                return (
                  <SelectField
                    key={p.id}
                    label={p.label}
                    value={String(val)}
                    options={p.options ?? []}
                    onChange={(v) => updateNodeValue(id, p.id, v)}
                  />
                )
              }
              if (p.widget === 'colorRamp') {
                return (
                  <ColorRampField
                    key={p.id}
                    value={(val as ColorRampStop[]) ?? []}
                    onChange={(v) => updateNodeValue(id, p.id, v)}
                  />
                )
              }
              return null
            })}
          </div>
        )}

        {def.inputs.length > 0 && (
          <div className="flex flex-col gap-1 border-t border-white/5 px-3 pt-1.5">
            {def.inputs.map((inp) => {
              const isConnected = connectedInputs.has(inp.id)
              const val = data.values[inp.id]
              return (
                <div key={inp.id} className="relative flex items-center">
                  <Handle
                    type="target"
                    position={Position.Left}
                    id={`${INPUT_HANDLE_PREFIX}${inp.id}`}
                    style={{ background: SOCKET_COLORS[inp.type], width: 10, height: 10, left: -6, border: '1px solid rgba(0,0,0,0.5)' }}
                  />
                  <div className="ml-2 w-full">
                    {isConnected || inp.type === 'vector' || inp.type === 'shader' ? (
                      <span className="text-[11px] text-neutral-300">{inp.label}</span>
                    ) : inp.type === 'color' ? (
                      <ColorField
                        label={inp.label}
                        value={(val as [number, number, number]) ?? [0, 0, 0]}
                        onChange={(v) => updateNodeValue(id, inp.id, v)}
                      />
                    ) : (
                      <NumberField
                        label={inp.label}
                        value={typeof val === 'number' ? val : 0}
                        onChange={(v) => updateNodeValue(id, inp.id, v)}
                        step={0.05}
                      />
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
