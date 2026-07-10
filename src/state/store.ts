import {
  applyEdgeChanges,
  applyNodeChanges,
  type Connection,
  type Edge,
  type EdgeChange,
  type Node,
  type NodeChange,
} from '@xyflow/react'
import { create } from 'zustand'
import { NODE_DEF_MAP, type NodeInstanceData } from '../nodeDefs'
import { INPUT_HANDLE_PREFIX, OUTPUT_HANDLE_PREFIX } from '../compiler/compileGraph'
import type { Preset } from '../presets'

export type MeshShape = 'sphere' | 'cube' | 'torus' | 'plane'

let idCounter = 1
const nextId = () => `node_${idCounter++}`

function makeNode(typeId: string, position: { x: number; y: number }): Node<NodeInstanceData> {
  const def = NODE_DEF_MAP[typeId]
  const values: Record<string, unknown> = {}
  for (const input of def.inputs) {
    if (typeof input.default === 'number') values[input.id] = input.default
    else if (Array.isArray(input.default)) values[input.id] = [...input.default]
  }
  for (const p of def.params) {
    values[p.id] = Array.isArray(p.default)
      ? p.default.map((s) => ({ ...s }))
      : p.default
  }
  return {
    id: nextId(),
    type: 'shaderNode',
    position,
    data: { typeId, label: def.label, values },
  }
}

interface GraphState {
  nodes: Node<NodeInstanceData>[]
  edges: Edge[]
  meshShape: MeshShape
  selectedNodeId: string | null
  onNodesChange: (changes: NodeChange<Node<NodeInstanceData>>[]) => void
  onEdgesChange: (changes: EdgeChange[]) => void
  onConnect: (connection: Connection) => void
  addNode: (typeId: string, position: { x: number; y: number }) => void
  updateNodeValue: (nodeId: string, key: string, value: unknown) => void
  deleteNode: (nodeId: string) => void
  selectNode: (nodeId: string | null) => void
  setMeshShape: (shape: MeshShape) => void
  loadPreset: (preset: Preset) => void
}

function defaultGraph(): { nodes: Node<NodeInstanceData>[]; edges: Edge[] } {
  const texCoord = makeNode('texCoord', { x: -80, y: 260 })
  const bsdf = makeNode('principledBSDF', { x: 420, y: 60 })
  const output = makeNode('materialOutput', { x: 820, y: 100 })
  return {
    nodes: [texCoord, bsdf, output],
    edges: [
      {
        id: `e_${bsdf.id}_${output.id}`,
        source: bsdf.id,
        sourceHandle: `${OUTPUT_HANDLE_PREFIX}bsdf`,
        target: output.id,
        targetHandle: `${INPUT_HANDLE_PREFIX}surface`,
      },
    ],
  }
}

const initial = defaultGraph()

export const useGraphStore = create<GraphState>((set, get) => ({
  nodes: initial.nodes,
  edges: initial.edges,
  meshShape: 'sphere',
  selectedNodeId: null,

  onNodesChange: (changes) => {
    set({ nodes: applyNodeChanges(changes, get().nodes) })
  },
  onEdgesChange: (changes) => {
    set({ edges: applyEdgeChanges(changes, get().edges) })
  },
  onConnect: (connection) => {
    if (!connection.sourceHandle || !connection.targetHandle) return
    set({
      edges: [
        ...get().edges.filter(
          (e) => !(e.target === connection.target && e.targetHandle === connection.targetHandle),
        ),
        {
          id: `e_${connection.source}_${connection.sourceHandle}_${connection.target}_${connection.targetHandle}_${Date.now()}`,
          source: connection.source!,
          sourceHandle: connection.sourceHandle,
          target: connection.target!,
          targetHandle: connection.targetHandle,
        },
      ],
    })
  },
  addNode: (typeId, position) => {
    const node = makeNode(typeId, position)
    set({ nodes: [...get().nodes, node], selectedNodeId: node.id })
  },
  updateNodeValue: (nodeId, key, value) => {
    set({
      nodes: get().nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, values: { ...n.data.values, [key]: value } } } : n,
      ),
    })
  },
  deleteNode: (nodeId) => {
    set({
      nodes: get().nodes.filter((n) => n.id !== nodeId),
      edges: get().edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      selectedNodeId: get().selectedNodeId === nodeId ? null : get().selectedNodeId,
    })
  },
  selectNode: (nodeId) => set({ selectedNodeId: nodeId }),
  setMeshShape: (shape) => set({ meshShape: shape }),
  loadPreset: (preset) => {
    idCounter = 1
    const nodes = preset.nodes.map((n) => {
      const node = makeNode(n.typeId, n.position)
      Object.assign(node.data.values, n.values ?? {})
      preset.idMap = preset.idMap ?? {}
      preset.idMap[n.key] = node.id
      return node
    })
    const edges: Edge[] = preset.edges.map((e, i) => ({
      id: `preset_e_${i}`,
      source: preset.idMap![e.from],
      sourceHandle: `${OUTPUT_HANDLE_PREFIX}${e.fromSocket}`,
      target: preset.idMap![e.to],
      targetHandle: `${INPUT_HANDLE_PREFIX}${e.toSocket}`,
    }))
    set({ nodes, edges, selectedNodeId: null, meshShape: preset.meshShape ?? 'sphere' })
  },
}))
