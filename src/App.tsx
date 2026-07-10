import { useRef, useState } from 'react'
import { ReactFlowProvider } from '@xyflow/react'
import { Toolbar } from './components/Toolbar'
import { ViewportPanel } from './components/Viewport/ViewportPanel'
import { NodeEditorPanel } from './components/NodeEditor/NodeEditorPanel'
import { AddNodePanel } from './components/Sidebar/AddNodePanel'
import { InspectorPanel } from './components/Sidebar/InspectorPanel'

function VerticalSplit() {
  const [topPct, setTopPct] = useState(55)
  const containerRef = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)

  const onPointerDown = () => {
    dragging.current = true
    const onMove = (e: PointerEvent) => {
      if (!dragging.current || !containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const pct = ((e.clientY - rect.top) / rect.height) * 100
      setTopPct(Math.min(85, Math.max(20, pct)))
    }
    const onUp = () => {
      dragging.current = false
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }

  return (
    <div ref={containerRef} className="flex min-h-0 flex-1 flex-col">
      <div style={{ height: `${topPct}%` }} className="min-h-0">
        <ViewportPanel />
      </div>
      <div
        onPointerDown={onPointerDown}
        className="h-1.5 shrink-0 cursor-row-resize bg-black/70 hover:bg-orange-500/50"
      />
      <div style={{ height: `${100 - topPct}%` }} className="min-h-0">
        <NodeEditorPanel />
      </div>
    </div>
  )
}

export default function App() {
  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#1b1b1d] font-sans">
      <Toolbar />
      <div className="flex min-h-0 flex-1">
        <aside className="w-56 shrink-0 overflow-y-auto border-r border-black/60 bg-[#232326]">
          <AddNodePanel />
        </aside>
        <ReactFlowProvider>
          <VerticalSplit />
        </ReactFlowProvider>
        <aside className="w-64 shrink-0 overflow-y-auto border-l border-black/60 bg-[#232326]">
          <InspectorPanel />
        </aside>
      </div>
    </div>
  )
}
