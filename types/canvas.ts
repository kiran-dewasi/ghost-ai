import type { Node, Edge } from "@xyflow/react"

// ── Node data ───────────────────────────────────────────────────────────────

export interface CanvasNodeData extends Record<string, unknown> {
  label: string
  color?: string
  shape?: "rectangle" | "circle" | "diamond"
}

// ── Custom node and edge types ──────────────────────────────────────────────

export type CanvasNode = Node<CanvasNodeData, "canvasNode">

export type CanvasEdge = Edge<Record<string, unknown>, "canvasEdge">
