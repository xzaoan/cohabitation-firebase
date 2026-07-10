// Core type system for the shader node graph.
// Mirrors Blender's socket types & color coding so the editor feels familiar.

export type SocketType = 'float' | 'vector' | 'color' | 'shader'

export const SOCKET_COLORS: Record<SocketType, string> = {
  float: '#a1a1a1',
  vector: '#7d7ded',
  color: '#e2d326',
  shader: '#6bc46b',
}

export interface SocketDef {
  id: string
  label: string
  type: SocketType
  /** Default literal value used when the socket is not connected. */
  default?: number | [number, number, number] | string
}

export type WidgetKind =
  | 'none'
  | 'float'
  | 'slider01'
  | 'color'
  | 'select'
  | 'colorRamp'

export interface ParamDef {
  id: string
  label: string
  widget: WidgetKind
  default: unknown
  options?: { value: string; label: string }[]
  min?: number
  max?: number
  step?: number
}

export interface ColorRampStop {
  position: number
  color: [number, number, number]
}

export interface CompiledSocket {
  /** GLSL expression yielding this socket's value */
  expr: string
}

export interface GlslContext {
  /** unique id -> already-emitted declarations (topological order) */
  lines: string[]
  /** produce a fresh unique variable name */
  fresh: (hint: string) => string
}

export interface NodeInstanceData {
  typeId: string
  label: string
  values: Record<string, unknown>
  [key: string]: unknown
}

export interface NodeTypeDef {
  id: string
  label: string
  category: string
  description: string
  inputs: SocketDef[]
  outputs: SocketDef[]
  params: ParamDef[]
  /** Per-param / per-input doc string shown in the inspector panel. */
  fieldDocs?: Record<string, string>
  /**
   * Generates GLSL for this node given already-resolved GLSL expressions
   * for every input socket, and the node's own param values.
   * Returns a GLSL expression string for each output socket id.
   */
  emit: (
    ctx: GlslContext,
    inputs: Record<string, string>,
    params: Record<string, unknown>,
  ) => Record<string, string>
}
