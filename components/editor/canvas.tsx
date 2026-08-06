"use client"

import { useCallback, useRef } from "react"
import {
  ReactFlow,
  Background,
  MiniMap,
  BackgroundVariant,
  ConnectionMode,
  type OnDelete,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import { useLiveblocksFlow } from "@liveblocks/react-flow"
import { useMyPresence, useOthers } from "@liveblocks/react"
import type { CanvasNode, CanvasEdge } from "@/types/canvas"

interface CanvasProps {
  projectName: string
}

/**
 * GhostAI Canvas — ReactFlow wired to Liveblocks storage via useLiveblocksFlow.
 *
 * - Nodes and edges are synced across all collaborators in real time.
 * - Suspense is enabled: the canvas renders only when storage is ready.
 * - Cursor presence is broadcast via useMyPresence / shown via useOthers.
 * - Scope: no custom node/edge rendering, no persistence logic, no AI behavior.
 */
export function Canvas({ projectName }: CanvasProps) {
  const flowRef = useRef<HTMLDivElement>(null)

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

  return (
    <div
      ref={flowRef}
      className="relative h-full w-full"
      aria-label={`Canvas: ${projectName}`}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDelete={onDelete as OnDelete}
        // Loose connection: allow connecting to the pane, not just handles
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
