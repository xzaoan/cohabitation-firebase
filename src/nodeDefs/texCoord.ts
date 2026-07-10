import type { NodeTypeDef } from './types'

export const texCoordDef: NodeTypeDef = {
  id: 'texCoord',
  label: 'Texture Coordinate',
  category: 'Input',
  description:
    '提供不同座標空間，作為程序化紋理節點（Noise、Checker…）的取樣座標。',
  inputs: [],
  outputs: [
    { id: 'generated', label: 'Generated', type: 'vector' },
    { id: 'uv', label: 'UV', type: 'vector' },
    { id: 'normal', label: 'Normal', type: 'vector' },
  ],
  params: [],
  fieldDocs: {
    generated: '模型的物件空間座標（簡化版 Blender Generated），適合當作雜訊/棋盤格的輸入座標，隨物體移動而不隨世界位移。',
    uv: 'UV 展開座標 (0~1)，來源於網格的 UV 貼圖。',
    normal: '物體表面法線方向，可用於視角相關效果。',
  },
  emit: (ctx) => {
    const gen = ctx.fresh('texcoGen')
    const uv = ctx.fresh('texcoUV')
    const nrm = ctx.fresh('texcoNormal')
    ctx.lines.push(`vec3 ${gen} = vObjectPosition;`)
    ctx.lines.push(`vec3 ${uv} = vec3(vUv, 0.0);`)
    ctx.lines.push(`vec3 ${nrm} = normalize(vWorldNormal);`)
    return { generated: gen, uv, normal: nrm }
  },
}
