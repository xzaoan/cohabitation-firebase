import type { ColorRampStop, NodeTypeDef } from './types'
import { f, vec3Lit } from './glslUtil'

const defaultStops: ColorRampStop[] = [
  { position: 0, color: [0, 0, 0] },
  { position: 1, color: [1, 1, 1] },
]

export const colorRampDef: NodeTypeDef = {
  id: 'colorRamp',
  label: 'Color Ramp',
  category: 'Converter',
  description:
    '將 0~1 的灰階值映射成漸層顏色，是把雜訊/棋盤格轉換成材質配色最常用的節點。',
  inputs: [{ id: 'fac', label: 'Fac', type: 'float', default: 0 }],
  outputs: [
    { id: 'color', label: 'Color', type: 'color' },
    { id: 'alpha', label: 'Alpha', type: 'float' },
  ],
  params: [
    { id: 'stops', label: 'Stops', widget: 'colorRamp', default: defaultStops },
  ],
  fieldDocs: {
    fac: '輸入的灰階強度，通常來自 Noise/Checker 的 Fac 或另一個 Math 節點。',
    stops: '雙擊漸層條新增色標，拖曳調整位置，點選色標編輯顏色。',
  },
  emit: (ctx, inputs, params) => {
    const stops = ((params.stops as ColorRampStop[] | undefined) ?? defaultStops)
      .slice()
      .sort((a, b) => a.position - b.position)
    const t = ctx.fresh('rampT')
    const col = ctx.fresh('rampColor')
    ctx.lines.push(`float ${t} = clamp(${inputs.fac}, 0.0, 1.0);`)
    ctx.lines.push(`vec3 ${col} = ${vec3Lit(stops[0].color)};`)
    for (let i = 1; i < stops.length; i++) {
      const prev = stops[i - 1]
      const cur = stops[i]
      const span = Math.max(cur.position - prev.position, 0.0001)
      ctx.lines.push(
        `${col} = mix(${col}, ${vec3Lit(cur.color)}, clamp((${t} - ${f(prev.position)}) / ${f(span)}, 0.0, 1.0));`,
      )
    }
    return { color: col, alpha: t }
  },
}
