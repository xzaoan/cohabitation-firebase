import type { NodeTypeDef } from './types'

const OPS = [
  { value: 'add', label: 'Add' },
  { value: 'subtract', label: 'Subtract' },
  { value: 'multiply', label: 'Multiply' },
  { value: 'divide', label: 'Divide' },
  { value: 'power', label: 'Power' },
  { value: 'minimum', label: 'Minimum' },
  { value: 'maximum', label: 'Maximum' },
  { value: 'sine', label: 'Sine' },
  { value: 'absolute', label: 'Absolute' },
  { value: 'clamp', label: 'Clamp (0~1)' },
]

function opExpr(op: string, a: string, b: string): string {
  switch (op) {
    case 'add':
      return `${a} + ${b}`
    case 'subtract':
      return `${a} - ${b}`
    case 'multiply':
      return `${a} * ${b}`
    case 'divide':
      return `${a} / max(${b}, 0.0001)`
    case 'power':
      return `pow(max(${a}, 0.0), ${b})`
    case 'minimum':
      return `min(${a}, ${b})`
    case 'maximum':
      return `max(${a}, ${b})`
    case 'sine':
      return `sin(${a})`
    case 'absolute':
      return `abs(${a})`
    case 'clamp':
      return `clamp(${a}, 0.0, 1.0)`
    default:
      return a
  }
}

export const mathNodeDef: NodeTypeDef = {
  id: 'mathNode',
  label: 'Math',
  category: 'Converter',
  description: '對數值做基礎數學運算，是調整/組合各種灰階訊號的萬用工具。',
  inputs: [
    { id: 'value1', label: 'Value1', type: 'float', default: 0.5 },
    { id: 'value2', label: 'Value2', type: 'float', default: 0.5 },
  ],
  outputs: [{ id: 'value', label: 'Value', type: 'float' }],
  params: [
    { id: 'operation', label: 'Operation', widget: 'select', default: 'add', options: OPS },
  ],
  fieldDocs: {
    operation: '選擇運算方式；Sine / Absolute / Clamp 只使用 Value1。',
  },
  emit: (ctx, inputs, params) => {
    const op = String(params.operation ?? 'add')
    const out = ctx.fresh('mathOut')
    ctx.lines.push(`float ${out} = ${opExpr(op, inputs.value1, inputs.value2)};`)
    return { value: out }
  },
}
