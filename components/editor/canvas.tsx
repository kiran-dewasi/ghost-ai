"use client"

import { useCallback, useRef } from "react"
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  MiniMap,
  BackgroundVariant,
  ConnectionMode,
  useReactFlow,
  type OnDelete,
  type NodeTypes,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { useLiveblocksFlow } from "@liveblocks/react-flow"
import { useMyPresence, useOthers } from "@liveblocks/react"
import type { CanvasNode, CanvasEdge } from "@/types/canvas"
import { ShapePanel, DRAG_TYPE, type ShapeDragPayload } from "@/components/editor/shape-panel"
import { CanvasNodeRenderer } from "@/components/editor/canvas-node-renderer"

// ── Custom node type registry ────────────────────────────────────────────────

const nodeTypes: NodeTypes = {
  canvasNode: CanvasNodeRenderer,
}

// ── Node ID counter ──────────────────────────────────────────────────────────

let _nodeCounter = 0
function nextNodeId(shape: string): string {
  _nodeCounter += 1
  return `${shape}-${Date.now()}-${_nodeCounter}`
}

// ── Default node color ────────────────────────────────────────────────────────

const DEFAULT_NODE_COLOR = "#334155" // slate-700

// ── Props ────────────────────────────────────────────────────────────────────

interface CanvasProps {
  projectName: string
}

// ─────────────────────────────────────────────────────────────────────────────
// Canvas (public export)
//
// Outer shell. Wraps everything in ReactFlowProvider so that inner components
// can call useReactFlow(). All Liveblocks hooks, cursor logic, and drop
// handling live in CanvasContent.
// ─────────────────────────────────────────────────────────────────────────────

export function Canvas({ projectName }: CanvasProps) {
  return (
    <ReactFlowProvider>
      <CanvasContent projectName={projectName} />
    </ReactFlowProvider>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// CanvasContent
//
// All the real logic. Lives inside ReactFlowProvider so every hook is valid.
// ─────────────────────────────────────────────────────────────────────────────

function CanvasContent({ projectName }: CanvasProps) {
  const flowRef = useRef<HTMLDivElement>(null)

  // ✅ Safe: this component is a child of ReactFlowProvider (via Canvas above)
  const { screenToFlowPosition, addNodes } = useReactFlow()

  // ── Liveblocks-synced nodes/edges (suspense mode) ───────────────────────
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onDelete,
  } = useLiveblocksFlow<CanvasNode, CanvasEdge>({ suspense: true })

  // ── Cursor presence ─────────────────────────────────────────────────────
  const [, updateMyPresence] = useMyPresence()
  const others = useOthers()

  const onMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!flowRef.current) return
      const rect = flowRef.current.getBoundingClientRect()
      updateMyPresence({
        cursor: {
          x: Math.round(e.clientX - rect.left),
          y: Math.round(e.clientY - rect.top),
        },
      })
    },
    [updateMyPresence]
  )

  const onMouseLeave = useCallback(() => {
    updateMyPresence({ cursor: null })
  }, [updateMyPresence])

  // ── Drag-over: allow drop ────────────────────────────────────────────────
  const onDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "copy"
  }, [])

  // ── Drop: create a new node at the canvas position ───────────────────────
  const onDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()

      const raw = e.dataTransfer.getData(DRAG_TYPE)
      if (!raw) return

      let payload: ShapeDragPayload
      try {
        payload = JSON.parse(raw) as ShapeDragPayload
      } catch {
        return
      }

      // Convert screen coordinates → canvas (flow) coordinates
      const position = screenToFlowPosition({
        x: e.clientX,
        y: e.clientY,
      })

      // Centre the node on the drop point
      position.x -= payload.width / 2
      position.y -= payload.height / 2

      const newNode: CanvasNode = {
        id: nextNodeId(payload.shape),
        type: "canvasNode",
        position,
        data: {
          label: "",
          color: DEFAULT_NODE_COLOR,
          shape: payload.shape,
        },
        style: {
          width: payload.width,
          height: payload.height,
        },
      }

      addNodes(newNode)
    },
    [screenToFlowPosition, addNodes]
  )

  return (
    <div
      ref={flowRef}
      className="relative h-full w-full"
      aria-label={`Canvas: ${projectName}`}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      onDragOver={onDragOver}
      onDrop={onDrop}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDelete={onDelete as OnDelete}
        nodeTypes={nodeTypes}
        connectionMode={ConnectionMode.Loose}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        proOptions={{ hideAttribution: true }}
        style={{ background: "#0a0a0a" }}
      >
        {/* Dot-pattern background */}
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1}
          color="#333333"
        />

        {/* MiniMap */}
        <MiniMap
          style={{
            background: "#111111",
            border: "1px solid #333",
          }}
          nodeColor="#444"
          maskColor="rgba(0,0,0,0.5)"
        />
      </ReactFlow>

      {/* ── Shape panel ────────────────────────────────────────────────────── */}
      <ShapePanel />

      {/* ── Other users' cursors ──────────────────────────────────────────── */}
      {others.map(({ connectionId, presence, info }) => {
        if (!presence.cursor) return null
        const color = info?.cursorColor ?? "#64B5F6"
        const name = info?.name ?? "Guest"
        return (
          <div
            key={connectionId}
            className="pointer-events-none absolute"
            style={{
              left: presence.cursor.x,
              top: presence.cursor.y,
              transform: "translate(-2px, -2px)",
              zIndex: 50,
            }}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2 2L8.5 16L10.5 10.5L16 8.5L2 2Z"
                fill={color}
                stroke="white"
                strokeWidth="1.2"
              />
            </svg>
            <span
              className="mt-1 block max-w-[120px] truncate rounded px-1.5 py-0.5 text-xs font-medium text-white"
              style={{ backgroundColor: color }}
            >
              {name}
            </span>
          </div>
        )
      })}

      {/* ── Empty-state overlay ───────────────────────────────────────────── */}
      {nodes.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3">
          <p className="text-sm text-muted-foreground">
            Describe your architecture to get started.
          </p>
        </div>
      )}
    </div>
  )
}
