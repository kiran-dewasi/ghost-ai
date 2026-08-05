"use client"

import { useState, useCallback } from "react"
import { useRouter, useParams } from "next/navigation"

// ─── Types ────────────────────────────────────────────────────────────────────

export type DialogType = "create" | "rename" | "delete" | null

export interface Project {
  id: string
  name: string
  owned: boolean
}

export interface ProjectDialogState {
  open: DialogType
  selectedProject: Project | null
}

export interface ProjectFormState {
  name: string
  /** Derived room ID: slugified name + short unique suffix */
  roomId: string
}

export interface UseProjectActionsReturn {
  // dialog state
  dialogState: ProjectDialogState
  // form state
  formState: ProjectFormState
  // loading / error state
  isLoading: boolean
  error: string | null
  // actions
  openCreateDialog: () => void
  openRenameDialog: (project: Project) => void
  openDeleteDialog: (project: Project) => void
  closeDialog: () => void
  setName: (name: string) => void
  handleCreate: () => Promise<void>
  handleRename: () => Promise<void>
  handleDelete: () => Promise<void>
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Slugify a display name into a URL-safe room-ID segment. */
function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
}

/** Generate a 6-char alphanumeric suffix for uniqueness. */
function shortSuffix(): string {
  return Math.random().toString(36).slice(2, 8)
}

/** Build the Liveblocks-compatible room ID from a project name. */
function buildRoomId(name: string): string {
  const base = slugify(name)
  if (!base) return shortSuffix()
  return `${base}-${shortSuffix()}`
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useProjectActions(): UseProjectActionsReturn {
  const router = useRouter()
  const params = useParams<{ projectId?: string }>()

  const [dialogState, setDialogState] = useState<ProjectDialogState>({
    open: null,
    selectedProject: null,
  })

  const [formState, setFormState] = useState<ProjectFormState>({
    name: "",
    roomId: "",
  })

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ── Open helpers ──────────────────────────────────────────────────────────

  const openCreateDialog = useCallback(() => {
    setError(null)
    setFormState({ name: "", roomId: "" })
    setDialogState({ open: "create", selectedProject: null })
  }, [])

  const openRenameDialog = useCallback((project: Project) => {
    setError(null)
    // Pre-fill with current project name (spec: rename dialog pre-fills current name)
    setFormState({ name: project.name, roomId: "" })
    setDialogState({ open: "rename", selectedProject: project })
  }, [])

  const openDeleteDialog = useCallback((project: Project) => {
    setError(null)
    setFormState({ name: project.name, roomId: "" })
    setDialogState({ open: "delete", selectedProject: project })
  }, [])

  const closeDialog = useCallback(() => {
    setDialogState({ open: null, selectedProject: null })
    setFormState({ name: "", roomId: "" })
    setError(null)
  }, [])

  // ── Name change — derive room ID live ──────────────────────────────────────

  const setName = useCallback(
    (name: string) => {
      // Only recompute room ID for the create dialog (rename doesn't need one)
      if (dialogState.open === "create") {
        setFormState({ name, roomId: buildRoomId(name) })
      } else {
        setFormState((prev) => ({ ...prev, name }))
      }
    },
    [dialogState.open]
  )

  // ── Create ────────────────────────────────────────────────────────────────

  const handleCreate = useCallback(async () => {
    const trimmedName = formState.name.trim()
    if (!trimmedName) return

    // Ensure room ID is set (may be empty if user typed then cleared)
    const roomId = formState.roomId || buildRoomId(trimmedName)

    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, roomId }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error ?? "Failed to create project")
      }

      const project = await res.json()
      closeDialog()

      // Spec: navigate to the new workspace after creation
      router.push(`/editor/${project.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }, [formState, closeDialog, router])

  // ── Rename ────────────────────────────────────────────────────────────────

  const handleRename = useCallback(async () => {
    const trimmedName = formState.name.trim()
    if (!trimmedName || !dialogState.selectedProject) return

    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch(
        `/api/projects/${dialogState.selectedProject.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: trimmedName }),
        }
      )

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error ?? "Failed to rename project")
      }

      closeDialog()
      // Spec: refresh on success
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }, [formState, dialogState.selectedProject, closeDialog, router])

  // ── Delete ────────────────────────────────────────────────────────────────

  const handleDelete = useCallback(async () => {
    if (!dialogState.selectedProject) return

    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch(
        `/api/projects/${dialogState.selectedProject.id}`,
        { method: "DELETE" }
      )

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error ?? "Failed to delete project")
      }

      closeDialog()

      // Spec: redirect to /editor if deleting the active workspace, otherwise refresh
      const activeProjectId = params?.projectId
      if (activeProjectId === dialogState.selectedProject.id) {
        router.push("/editor")
      } else {
        router.refresh()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }, [dialogState.selectedProject, closeDialog, router, params])

  return {
    dialogState,
    formState,
    isLoading,
    error,
    openCreateDialog,
    openRenameDialog,
    openDeleteDialog,
    closeDialog,
    setName,
    handleCreate,
    handleRename,
    handleDelete,
  }
}
