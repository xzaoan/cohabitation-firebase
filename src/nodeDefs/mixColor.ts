import type { NodeTypeDef } from './types'

const MODES = [
  { value: 'mix', label: 'Mix' },
  { value: 'add', label: 'Add' },
  { value: 'multiply', label: 'Multiply' },
  { value: 'screen', label: 'Screen' },
  { value: 'subtract', label: 'Subtract' },
  { value: 'overlay', label: 'Overlay' },
]

function blend(mode: string, a: string, b: string): string {
  switch (mode) {
    case 'add':
      return `${a} + ${b}`
    case 'multiply':
      return `${a} * ${b}`
    case 'screen':
      return `1.0 - (1.0 - ${a}) * (1.0 - ${b})`
    case 'subtract':
      return `${a} - ${b}`
    case 'overlay':
      return `mix(2.0 * ${a} * ${b}, 1.0 - 2.0 * (1.0 - ${a}) * (1.0 - ${b}), step(0.5, ${a}))`
    case 'mix':
    default:
      return b
  }
}

export const mixColorDef: NodeTypeDef = {
  id: 'mixColor',
  label: 'Mix Color',
  category: 'Color',
  description: '依 Factor 混合兩個顏色，可切換不同混合模式（Mix/Add/Multiply…）。',
  inputs: [
    { id: 'fac', label: 'Factor', type: 'float', default: 0.5 },
    { id: 'color1', label: 'Color1', type: 'color', default: [0.6, 0.6, 0.6] },
    { id: 'color2', label: 'Color2', type: 'color', default: [1, 1, 1] },
  ],
  outputs: [{ id: 'color', label: 'Color', type: 'color' }],
  params: [
    { id: 'mode', label: 'Blend Mode', widget: 'select', default: 'mix', options: MODES },
  ],
  fieldDocs: {
    fac: '0 = 完全 Color1，1 = 完全 Color2（或完全套用混合模式效果）。',
    mode: '混合運算方式，與 Blender 的 Mix 節點一致。',
  },
  emit: (ctx, inputs, params) => {
    const mode = String(params.mode ?? 'mix')
    const blended = ctx.fresh('mixBlend')
    const out = ctx.fresh('mixOut')
    ctx.lines.push(`vec3 ${blended} = ${blend(mode, inputs.color1, inputs.color2)};`)
    ctx.lines.push(`vec3 ${out} = mix(${inputs.color1}, ${blended}, clamp(${inputs.fac}, 0.0, 1.0));`)
    return { color: out }
  },
}
