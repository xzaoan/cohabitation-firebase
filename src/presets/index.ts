import type { MeshShape } from '../state/store'

export interface PresetNode {
  key: string
  typeId: string
  position: { x: number; y: number }
  values?: Record<string, unknown>
}

export interface PresetEdge {
  from: string
  fromSocket: string
  to: string
  toSocket: string
}

export interface Preset {
  id: string
  label: string
  description: string
  meshShape?: MeshShape
  nodes: PresetNode[]
  edges: PresetEdge[]
  /** filled in at load time by the store */
  idMap?: Record<string, string>
}

export const PRESETS: Preset[] = [
  {
    id: 'basic',
    label: '基本材質',
    description: '最簡單的一顆 Principled BSDF 直接輸出，適合認識介面。',
    meshShape: 'sphere',
    nodes: [
      { key: 'bsdf', typeId: 'principledBSDF', position: { x: 420, y: 60 }, values: { metallic: 0.6, roughness: 0.25 } },
      { key: 'out', typeId: 'materialOutput', position: { x: 820, y: 100 } },
    ],
    edges: [{ from: 'bsdf', fromSocket: 'bsdf', to: 'out', toSocket: 'surface' }],
  },
  {
    id: 'checkerFloor',
    label: '程序化棋盤格',
    description: 'Texture Coordinate → Checker Texture → Principled BSDF，理解貼圖座標如何驅動顏色。',
    meshShape: 'plane',
    nodes: [
      { key: 'tc', typeId: 'texCoord', position: { x: -260, y: 260 } },
      {
        key: 'checker',
        typeId: 'checkerTexture',
        position: { x: 60, y: 220 },
        values: { scale: 8, color1: [0.92, 0.92, 0.92], color2: [0.04, 0.04, 0.04] },
      },
      { key: 'bsdf', typeId: 'principledBSDF', position: { x: 480, y: 80 }, values: { roughness: 0.35 } },
      { key: 'out', typeId: 'materialOutput', position: { x: 880, y: 120 } },
    ],
    edges: [
      { from: 'tc', fromSocket: 'generated', to: 'checker', toSocket: 'vector' },
      { from: 'checker', fromSocket: 'color', to: 'bsdf', toSocket: 'baseColor' },
      { from: 'bsdf', fromSocket: 'bsdf', to: 'out', toSocket: 'surface' },
    ],
  },
  {
    id: 'noiseMarble',
    label: '雜訊大理石',
    description: 'Noise Texture 的 Fac 經 Color Ramp 轉成大理石紋路配色。',
    meshShape: 'sphere',
    nodes: [
      { key: 'tc', typeId: 'texCoord', position: { x: -260, y: 260 } },
      {
        key: 'noise',
        typeId: 'noiseTexture',
        position: { x: 60, y: 220 },
        values: { scale: 3, detail: 6, roughness: 0.55 },
      },
      {
        key: 'ramp',
        typeId: 'colorRamp',
        position: { x: 420, y: 240 },
        values: {
          stops: [
            { position: 0, color: [0.03, 0.03, 0.05] },
            { position: 0.5, color: [0.6, 0.62, 0.66] },
            { position: 0.55, color: [0.05, 0.05, 0.06] },
            { position: 1, color: [0.85, 0.85, 0.88] },
          ],
        },
      },
      { key: 'bsdf', typeId: 'principledBSDF', position: { x: 780, y: 80 }, values: { roughness: 0.2 } },
      { key: 'out', typeId: 'materialOutput', position: { x: 1160, y: 120 } },
    ],
    edges: [
      { from: 'tc', fromSocket: 'generated', to: 'noise', toSocket: 'vector' },
      { from: 'noise', fromSocket: 'fac', to: 'ramp', toSocket: 'fac' },
      { from: 'ramp', fromSocket: 'color', to: 'bsdf', toSocket: 'baseColor' },
      { from: 'bsdf', fromSocket: 'bsdf', to: 'out', toSocket: 'surface' },
    ],
  },
  {
    id: 'metalPlasticMask',
    label: '金屬 / 塑膠遮罩',
    description: 'Checker 的 Fac 同時驅動 Mix Color 與 Metallic，做出雙材質切換效果。',
    meshShape: 'cube',
    nodes: [
      { key: 'tc', typeId: 'texCoord', position: { x: -260, y: 260 } },
      { key: 'checker', typeId: 'checkerTexture', position: { x: 60, y: 220 }, values: { scale: 6 } },
      {
        key: 'mix',
        typeId: 'mixColor',
        position: { x: 420, y: 260 },
        values: { color1: [0.8, 0.05, 0.05], color2: [1.0, 0.78, 0.3] },
      },
      { key: 'bsdf', typeId: 'principledBSDF', position: { x: 780, y: 80 }, values: { roughness: 0.25 } },
      { key: 'out', typeId: 'materialOutput', position: { x: 1160, y: 120 } },
    ],
    edges: [
      { from: 'tc', fromSocket: 'generated', to: 'checker', toSocket: 'vector' },
      { from: 'checker', fromSocket: 'fac', to: 'mix', toSocket: 'fac' },
      { from: 'mix', fromSocket: 'color', to: 'bsdf', toSocket: 'baseColor' },
      { from: 'checker', fromSocket: 'fac', to: 'bsdf', toSocket: 'metallic' },
      { from: 'bsdf', fromSocket: 'bsdf', to: 'out', toSocket: 'surface' },
    ],
  },
]
