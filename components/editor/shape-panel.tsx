"use client"

/**
 * ShapePanel — floating pill-shaped toolbar at the bottom-centre of the canvas.
 *
 * Each button is draggable. The drag payload carries:
 *   { shape, width, height }
 * so the canvas drop handler can create a correctly-sized node.
 */

import { Square, Diamond, Circle, Pill, Cylinder, Hexagon } from "lucide-react"
import type { CanvasNodeData } from "@/types/canvas"

// ── Shape catalogue ─────────────────────────────────────────────────────────

type ShapeName = NonNullable<CanvasNodeData["shape"]>

interface ShapeDef {
  name: ShapeName
  label: string
  icon: React.ElementType
  /** Default node dimensions in pixels */
  defaultWidth: number
  defaultHeight: number
}

export const SHAPE_DEFS: ShapeDef[] = [
  { name: "rectangle", label: "Rectangle", icon: Square,   defaultWidth: 160, defaultHeight: 80  },
  { name: "diamond",   label: "Diamond",   icon: Diamond,  defaultWidth: 140, defaultHeight: 120 },
  { name: "circle",    label: "Circle",    icon: Circle,   defaultWidth: 100, defaultHeight: 100 },
  { name: "pill",      label: "Pill",      icon: Pill,     defaultWidth: 160, defaultHeight: 70  },
  { name: "cylinder",  label: "Cylinder",  icon: Cylinder, defaultWidth: 120, defaultHeight: 100 },
  { name: "hexagon",   label: "Hexagon",   icon: Hexagon,  defaultWidth: 130, defaultHeight: 110 },
]

// ── Drag payload type ────────────────────────────────────────────────────────

export interface ShapeDragPayload {
  shape: ShapeName
  width: number
  height: number
}

export const DRAG_TYPE = "application/ghost-shape"

// ── Component ────────────────────────────────────────────────────────────────

export function ShapePanel() {
  function onDragStart(e: React.DragEvent<HTMLButtonElement>, def: ShapeDef) {
    const payload: ShapeDragPayload = {
      shape: def.name,
      width: def.defaultWidth,
      height: def.defaultHeight,
    }
    e.dataTransfer.setData(DRAG_TYPE, JSON.stringify(payload))
    e.dataTransfer.effectAllowed = "copy"
  }

  return (
    <div
      className="absolute bottom-6 left-1/2 z-30 -translate-x-1/2"
      aria-label="Shape panel"
    >
      {/* Pill container */}
      <div
        className="
          flex items-center gap-1
          rounded-full border border-white/10
          bg-[#1a1a1a]/90 px-3 py-2
          shadow-xl backdrop-blur-md
        "
      >
        {SHAPE_DEFS.map((def) => {
          const Icon = def.icon
          return (
            <button
              key={def.name}
              id={`shape-btn-${def.name}`}
              draggable
              onDragStart={(e) => onDragStart(e, def)}
              title={def.label}
              aria-label={`Drag ${def.label}`}
              className="
                group flex h-9 w-9 cursor-grab items-center justify-center
                rounded-full text-zinc-400
                transition-colors duration-150
                hover:bg-white/10 hover:text-white
                active:cursor-grabbing
              "
            >
              <Icon className="h-[18px] w-[18px] transition-transform duration-150 group-hover:scale-110" />
            </button>
          )
        })}
      </div>
    </div>
  )
}
