import type { Edge, Node } from '@xyflow/react'
import { NODE_DEF_MAP, type NodeInstanceData, type SocketDef } from '../nodeDefs'
import { f, vec3Lit } from '../nodeDefs/glslUtil'
import { GLSL_PRELUDE, VERTEX_SHADER } from './glslLib'

export const INPUT_HANDLE_PREFIX = 'i:'
export const OUTPUT_HANDLE_PREFIX = 'o:'

export interface CompileResult {
  vertexShader: string
  fragmentShader: string
  error: string | null
}

function literalFor(def: SocketDef, value: unknown): string {
  if (def.type === 'vector') {
    if (typeof def.default === 'string') return def.default
    return 'vec3(0.0)'
  }
  if (def.type === 'float') {
    const v = typeof value === 'number' ? value : typeof def.default === 'number' ? def.default : 0
    return f(v)
  }
  if (def.type === 'color') {
    const v = Array.isArray(value)
      ? (value as [number, number, number])
      : Array.isArray(def.default)
        ? (def.default as [number, number, number])
        : ([0, 0, 0] as [number, number, number])
    return vec3Lit(v)
  }
  return 'vec3(0.0)'
}

const FALLBACK_SURFACE =
  'Surface(vec3(0.55, 0.55, 0.58), 0.0, 0.55, vec3(0.0))'

function wrapMain(bodyLines: string[], surfaceExpr: string): string {
  return `${GLSL_PRELUDE}

void main() {
${bodyLines.map((l) => `  ${l}`).join('\n')}
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPosition);
  vec3 color = shadeSurface(${surfaceExpr}, N, V);
  color = pow(max(color, vec3(0.0)), vec3(1.0 / 2.2));
  gl_FragColor = vec4(color, 1.0);
}
`
}

export function defaultCompileResult(): CompileResult {
  return {
    vertexShader: VERTEX_SHADER,
    fragmentShader: wrapMain([], FALLBACK_SURFACE),
    error: null,
  }
}

export function compileGraph(
  nodes: Node<NodeInstanceData>[],
  edges: Edge[],
): CompileResult {
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  const findIncoming = (nodeId: string, socketId: string) =>
    edges.find(
      (e) => e.target === nodeId && e.targetHandle === `${INPUT_HANDLE_PREFIX}${socketId}`,
    )

  const outputCache = new Map<string, Record<string, string>>()
  const visiting = new Set<string>()
  const lines: string[] = []
  let counter = 0
  const ctx = { lines, fresh: (hint: string) => `${hint}_${counter++}` }

  function resolveNode(nodeId: string): Record<string, string> {
    const cached = outputCache.get(nodeId)
    if (cached) return cached
    if (visiting.has(nodeId)) {
      throw new Error('偵測到節點迴圈連線，請檢查是否有節點接回自己。')
    }
    visiting.add(nodeId)
    const node = nodeMap.get(nodeId)
    if (!node) throw new Error(`找不到節點 ${nodeId}`)
    const def = NODE_DEF_MAP[node.data.typeId]
    if (!def) throw new Error(`未知節點類型 ${node.data.typeId}`)

    const inputExprs: Record<string, string> = {}
    for (const inputDef of def.inputs) {
      const edge = findIncoming(nodeId, inputDef.id)
      if (edge && edge.sourceHandle) {
        const srcOutputs = resolveNode(edge.source)
        const srcSocketId = edge.sourceHandle.slice(OUTPUT_HANDLE_PREFIX.length)
        const val = srcOutputs[srcSocketId]
        if (val === undefined) {
          throw new Error(`節點連線的輸出插槽 ${srcSocketId} 不存在`)
        }
        inputExprs[inputDef.id] = val
      } else {
        inputExprs[inputDef.id] = literalFor(inputDef, node.data.values?.[inputDef.id])
      }
    }

    const outputs = def.emit(ctx, inputExprs, node.data.values ?? {})
    visiting.delete(nodeId)
    outputCache.set(nodeId, outputs)
    return outputs
  }

  try {
    const outputNode = nodes.find((n) => n.data.typeId === 'materialOutput')
    if (!outputNode) {
      return { ...defaultCompileResult(), error: '找不到 Material Output 節點。' }
    }
    const surfaceEdge = findIncoming(outputNode.id, 'surface')
    if (!surfaceEdge || !surfaceEdge.sourceHandle) {
      return {
        vertexShader: VERTEX_SHADER,
        fragmentShader: wrapMain([], FALLBACK_SURFACE),
        error: '請將一個 Shader 節點（例如 Principled BSDF）接到 Material Output 的 Surface。',
      }
    }
    const srcOutputs = resolveNode(surfaceEdge.source)
    const surfaceVar = srcOutputs[surfaceEdge.sourceHandle.slice(OUTPUT_HANDLE_PREFIX.length)]
    if (!surfaceVar) {
      return { ...defaultCompileResult(), error: 'Surface 插槽沒有有效輸出。' }
    }

    return {
      vertexShader: VERTEX_SHADER,
      fragmentShader: wrapMain(lines, surfaceVar),
      error: null,
    }
  } catch (err) {
    return {
      ...defaultCompileResult(),
      error: err instanceof Error ? err.message : String(err),
    }
  }
}
