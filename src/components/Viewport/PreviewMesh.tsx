import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useGraphStore } from '../../state/store'
import { compileGraph } from '../../compiler/compileGraph'

export function PreviewMesh() {
  const nodes = useGraphStore((s) => s.nodes)
  const edges = useGraphStore((s) => s.edges)
  const meshShape = useGraphStore((s) => s.meshShape)
  const meshRef = useRef<THREE.Mesh>(null)

  const compiled = useMemo(() => compileGraph(nodes, edges), [nodes, edges])

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: compiled.vertexShader,
      fragmentShader: compiled.fragmentShader,
    })
  }, [compiled.vertexShader, compiled.fragmentShader])

  useEffect(() => () => material.dispose(), [material])

  const geometry = useMemo(() => {
    switch (meshShape) {
      case 'cube':
        return new THREE.BoxGeometry(1.5, 1.5, 1.5, 4, 4, 4)
      case 'torus':
        return new THREE.TorusKnotGeometry(0.85, 0.28, 220, 32)
      case 'plane':
        return new THREE.PlaneGeometry(2.6, 2.6, 8, 8)
      case 'sphere':
      default:
        return new THREE.SphereGeometry(1.15, 96, 64)
    }
  }, [meshShape])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      material={material}
      rotation={meshShape === 'plane' ? [-Math.PI / 2.6, 0, 0] : [0, 0, 0]}
      castShadow
      receiveShadow
    />
  )
}
