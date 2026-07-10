import { Background, BackgroundVariant, Controls, MiniMap, ReactFlow } from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useMemo } from 'react'
import { useGraphStore } from '../../state/store'
import { ShaderNode } from './ShaderNode'

const nodeTypes = { shaderNode: ShaderNode }

export function NodeEditorPanel() {
  const nodes = useGraphStore((s) => s.nodes)
  const edges = useGraphStore((s) => s.edges)
  const onNodesChange = useGraphStore((s) => s.onNodesChange)
  const onEdgesChange = useGraphStore((s) => s.onEdgesChange)
  const onConnect = useGraphStore((s) => s.onConnect)
  const selectNode = useGraphStore((s) => s.selectNode)
  const deleteNode = useGraphStore((s) => s.deleteNode)

  const edgeOptions = useMemo(
    () => ({ style: { stroke: '#c9c9c9', strokeWidth: 1.5 } }),
    [],
  )

  return (
    <div className="h-full w-full bg-[#1b1b1d]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        defaultEdgeOptions={edgeOptions}
        onNodeClick={(_, node) => selectNode(node.id)}
        onPaneClick={() => selectNode(null)}
        onNodesDelete={(deleted) => deleted.forEach((n) => deleteNode(n.id))}
        deleteKeyCode={['Backspace', 'Delete']}
        fitView
        proOptions={{ hideAttribution: true }}
        colorMode="dark"
      >
        <Background variant={BackgroundVariant.Dots} gap={18} size={1} color="#3a3a3d" />
        <Controls position="bottom-left" showInteractive={false} />
        <MiniMap
          position="bottom-right"
          pannable
          zoomable
          maskColor="rgba(0,0,0,0.6)"
          nodeColor="#555"
          style={{ background: '#111' }}
        />
      </ReactFlow>
    </div>
  )
}
