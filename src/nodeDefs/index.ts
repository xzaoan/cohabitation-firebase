import type { NodeTypeDef } from './types'
import { texCoordDef } from './texCoord'
import { noiseTextureDef } from './noiseTexture'
import { checkerTextureDef } from './checkerTexture'
import { colorRampDef } from './colorRamp'
import { mixColorDef } from './mixColor'
import { mathNodeDef } from './mathNode'
import { principledBSDFDef } from './principledBSDF'
import { materialOutputDef } from './materialOutput'

export const NODE_DEFS: NodeTypeDef[] = [
  texCoordDef,
  noiseTextureDef,
  checkerTextureDef,
  colorRampDef,
  mixColorDef,
  mathNodeDef,
  principledBSDFDef,
  materialOutputDef,
]

export const NODE_DEF_MAP: Record<string, NodeTypeDef> = Object.fromEntries(
  NODE_DEFS.map((d) => [d.id, d]),
)

export const CATEGORIES = Array.from(new Set(NODE_DEFS.map((d) => d.category)))

export * from './types'
