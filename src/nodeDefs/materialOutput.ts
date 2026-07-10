import type { NodeTypeDef } from './types'

export const materialOutputDef: NodeTypeDef = {
  id: 'materialOutput',
  label: 'Material Output',
  category: 'Output',
  description: '節點圖的最終輸出，3D 預覽視窗只會渲染連接到 Surface 的著色器結果。',
  inputs: [{ id: 'surface', label: 'Surface', type: 'shader' }],
  outputs: [],
  params: [],
  fieldDocs: {
    surface: '接上 Principled BSDF（或其他 shader 節點）的輸出。',
  },
  emit: () => ({}),
}
