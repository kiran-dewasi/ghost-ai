"use client"

/**
 * CanvasNodeRenderer — basic renderer for the "canvasNode" type.
 *
 * For this unit every shape is rendered as a simple bordered rectangle with
 * the label centred. Shape-specific visuals (diamond clip-path, circle
 * border-radius, etc.) will be added in a later unit.
 */

import { memo } from "react"
import { Handle, Position, type NodeProps } from "@xyflow/react"
import type { CanvasNode } from "@/types/canvas"

function CanvasNodeRendererRaw({ data, selected }: NodeProps<CanvasNode>) {
  const label = data.label ?? ""
  const color = data.color ?? "#334155" // slate-700 fallback

  return (
    <>
      {/* Input handle — centred on the top edge */}
      <Handle type="target" position={Position.Top} />

      {/* Node body */}
      <div
        className="
          flex h-full w-full items-center justify-center
          rounded-md border px-3 py-2 text-sm font-medium text-white
          transition-shadow duration-150
        "
        style={{
          backgroundColor: color,
          borderColor: selected ? "#818cf8" : "rgba(255,255,255,0.15)",
          boxShadow: selected ? "0 0 0 2px #818cf8" : "none",
          minWidth: 80,
          minHeight: 40,
        }}
      >
        {label || (
          <span className="text-xs text-white/40 italic">
            {data.shape ?? "node"}
          </span>
        )}
      </div>

      {/* Output handle — centred on the bottom edge */}
      <Handle type="source" position={Position.Bottom} />
    </>
  )
}

export const CanvasNodeRenderer = memo(CanvasNodeRendererRaw)
