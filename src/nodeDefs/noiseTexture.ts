import type { NodeTypeDef } from './types'
import { f } from './glslUtil'

export const noiseTextureDef: NodeTypeDef = {
  id: 'noiseTexture',
  label: 'Noise Texture',
  category: 'Texture',
  description:
    '以碎形布朗運動 (fBm) 產生程序化雜訊，是製作雲、木紋、雜訊粗糙度變化等效果的基礎節點。',
  inputs: [
    { id: 'vector', label: 'Vector', type: 'vector', default: 'vObjectPosition' },
    { id: 'scale', label: 'Scale', type: 'float', default: 5 },
    { id: 'detail', label: 'Detail', type: 'float', default: 2 },
    { id: 'roughness', label: 'Roughness', type: 'float', default: 0.5 },
  ],
  outputs: [
    { id: 'fac', label: 'Fac', type: 'float' },
    { id: 'color', label: 'Color', type: 'color' },
  ],
  params: [],
  fieldDocs: {
    vector: '取樣座標，未連接時預設使用 Generated 座標。',
    scale: '雜訊縮放，數值愈大花紋愈密集。',
    detail: '疊加的八度音階(octave)數量，愈高細節愈豐富但運算愈重。',
    roughness: '每個八度音階的振幅衰減率，愈高高頻細節愈強、愈粗糙。',
    fac: '灰階強度輸出 (0~1)，最常用於接到 Color Ramp 或當作 Roughness/Displacement。',
    color: '將 Fac 以三組獨立雜訊組成的彩色輸出。',
  },
  emit: (ctx, inputs) => {
    const fac = ctx.fresh('noiseFac')
    const col = ctx.fresh('noiseColor')
    ctx.lines.push(`float ${fac} = fbm3(${inputs.vector}, ${inputs.scale}, ${inputs.detail}, ${inputs.roughness});`)
    ctx.lines.push(
      `vec3 ${col} = vec3(${fac}, fbm3(${inputs.vector} + vec3(${f(31.7)}), ${inputs.scale}, ${inputs.detail}, ${inputs.roughness}), fbm3(${inputs.vector} + vec3(${f(-17.3)}), ${inputs.scale}, ${inputs.detail}, ${inputs.roughness}));`,
    )
    return { fac, color: col }
  },
}
