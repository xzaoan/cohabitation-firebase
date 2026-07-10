import type { NodeTypeDef } from './types'

export const checkerTextureDef: NodeTypeDef = {
  id: 'checkerTexture',
  label: 'Checker Texture',
  category: 'Texture',
  description: '產生棋盤格圖案，常用於地板、測試 UV 或當作 Mix 的遮罩。',
  inputs: [
    { id: 'vector', label: 'Vector', type: 'vector', default: 'vObjectPosition' },
    { id: 'color1', label: 'Color1', type: 'color', default: [0.8, 0.8, 0.8] },
    { id: 'color2', label: 'Color2', type: 'color', default: [0.05, 0.05, 0.05] },
    { id: 'scale', label: 'Scale', type: 'float', default: 5 },
  ],
  outputs: [
    { id: 'color', label: 'Color', type: 'color' },
    { id: 'fac', label: 'Fac', type: 'float' },
  ],
  params: [],
  fieldDocs: {
    vector: '取樣座標，未連接時預設使用 Generated 座標。',
    color1: '格子顏色 A。',
    color2: '格子顏色 B。',
    scale: '棋盤格密度。',
    fac: '0 或 1 的遮罩輸出，可接到 Mix 的 Factor 做雙材質切換。',
  },
  emit: (ctx, inputs) => {
    const p = ctx.fresh('chkP')
    const fac = ctx.fresh('chkFac')
    const col = ctx.fresh('chkColor')
    ctx.lines.push(`vec3 ${p} = ${inputs.vector} * ${inputs.scale};`)
    ctx.lines.push(
      `float ${fac} = mod(floor(${p}.x) + floor(${p}.y) + floor(${p}.z), 2.0);`,
    )
    ctx.lines.push(`vec3 ${col} = mix(${inputs.color2}, ${inputs.color1}, ${fac});`)
    return { color: col, fac }
  },
}
