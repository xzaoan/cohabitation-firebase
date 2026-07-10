import type { NodeTypeDef } from './types'

export const principledBSDFDef: NodeTypeDef = {
  id: 'principledBSDF',
  label: 'Principled BSDF',
  category: 'Shader',
  description:
    '物理基礎渲染 (PBR) 的核心著色器，結合 Base Color / Metallic / Roughness / Emission 決定物體的真實外觀，等同 Blender 的預設材質節點。',
  inputs: [
    { id: 'baseColor', label: 'Base Color', type: 'color', default: [0.8, 0.8, 0.8] },
    { id: 'metallic', label: 'Metallic', type: 'float', default: 0 },
    { id: 'roughness', label: 'Roughness', type: 'float', default: 0.5 },
    { id: 'emissionColor', label: 'Emission Color', type: 'color', default: [0, 0, 0] },
    { id: 'emissionStrength', label: 'Emission Strength', type: 'float', default: 0 },
  ],
  outputs: [{ id: 'bsdf', label: 'BSDF', type: 'shader' }],
  params: [],
  fieldDocs: {
    baseColor: '物體的固有色（albedo）。金屬材質下此顏色也決定反射高光的顏色。',
    metallic: '0 = 絕緣體（塑膠、木頭…），1 = 純金屬。金屬沒有漫反射，只有帶色反射。',
    roughness: '表面粗糙度，0 = 鏡面光滑，1 = 完全霧面漫反射。',
    emissionColor: '自發光顏色，讓表面看起來像光源。',
    emissionStrength: '自發光強度倍率。',
  },
  emit: (ctx, inputs) => {
    const s = ctx.fresh('surface')
    ctx.lines.push(
      `Surface ${s} = Surface(${inputs.baseColor}, clamp(${inputs.metallic}, 0.0, 1.0), clamp(${inputs.roughness}, 0.03, 1.0), ${inputs.emissionColor} * ${inputs.emissionStrength});`,
    )
    return { bsdf: s }
  },
}
