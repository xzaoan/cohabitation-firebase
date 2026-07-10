import { Canvas } from '@react-three/fiber'
import { Grid, OrbitControls } from '@react-three/drei'
import { useMemo } from 'react'
import { PreviewMesh } from './PreviewMesh'
import { useGraphStore } from '../../state/store'
import { compileGraph } from '../../compiler/compileGraph'

function CompileErrorBadge() {
  const nodes = useGraphStore((s) => s.nodes)
  const edges = useGraphStore((s) => s.edges)
  const error = useMemo(() => compileGraph(nodes, edges).error, [nodes, edges])
  if (!error) return null
  return (
    <div className="pointer-events-none absolute left-3 top-3 max-w-md rounded bg-red-950/90 px-3 py-2 text-xs text-red-200 shadow-lg">
      <span className="font-semibold">Shader 編譯提示：</span> {error}
    </div>
  )
}

export function ViewportPanel() {
  return (
    <div className="relative h-full w-full bg-[#2b2b2f]">
      <Canvas
        shadows
        camera={{ position: [2.6, 1.8, 3.2], fov: 40 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={['#2b2b2f']} />
        <PreviewMesh />
        <Grid
          position={[0, -1.2, 0]}
          args={[20, 20]}
          cellColor="#454549"
          sectionColor="#5c5c62"
          fadeDistance={14}
          fadeStrength={1.5}
          infiniteGrid
        />
        <OrbitControls makeDefault enableDamping dampingFactor={0.08} minDistance={1.5} maxDistance={12} />
      </Canvas>
      <CompileErrorBadge />
    </div>
  )
}
