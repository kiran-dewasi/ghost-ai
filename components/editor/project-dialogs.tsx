"use client"

import { useEffect, useRef, KeyboardEvent } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { UseProjectActionsReturn } from "@/hooks/use-project-actions"

// ─── Create Project Dialog ───────────────────────────────────────────────────

interface CreateProjectDialogProps {
  open: boolean
  formState: UseProjectActionsReturn["formState"]
  isLoading: boolean
  error: string | null
  setName: UseProjectActionsReturn["setName"]
  onConfirm: UseProjectActionsReturn["handleCreate"]
  onClose: UseProjectActionsReturn["closeDialog"]
}

export function CreateProjectDialog({
  open,
  formState,
  isLoading,
  error,
  setName,
  onConfirm,
  onClose,
}: CreateProjectDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Create Project</DialogTitle>
          <DialogDescription>
            Give your new architecture workspace a name.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 py-2">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-foreground" htmlFor="create-name">
              Project name
            </label>
            <Input
              id="create-name"
              placeholder="My awesome project"
              value={formState.name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              disabled={isLoading}
            />
          </div>

          {/* Spec: create dialog shows room ID preview */}
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Room ID preview</span>
            <div className="rounded-md bg-muted px-3 py-2 font-mono text-sm text-muted-foreground min-h-[36px] break-all">
              {formState.roomId || (
                <span className="opacity-40">room-id-will-appear-here</span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              This ID links the project to its live collaboration room.
            </p>
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={!formState.name.trim() || isLoading}
          >
            {isLoading ? "Creating…" : "Create Project"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Rename Project Dialog ───────────────────────────────────────────────────

interface RenameProjectDialogProps {
  open: boolean
  formState: UseProjectActionsReturn["formState"]
  isLoading: boolean
  error: string | null
  selectedProjectName: string | null
  setName: UseProjectActionsReturn["setName"]
  onConfirm: UseProjectActionsReturn["handleRename"]
  onClose: UseProjectActionsReturn["closeDialog"]
}

export function RenameProjectDialog({
  open,
  formState,
  isLoading,
  error,
  selectedProjectName,
  setName,
  onConfirm,
  onClose,
}: RenameProjectDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      // Auto-focus with small delay to let dialog animate in
      const t = setTimeout(() => inputRef.current?.focus(), 50)
      return () => clearTimeout(t)
    }
  }, [open])

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && formState.name.trim()) {
      onConfirm()
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Rename Project</DialogTitle>
          {/* Spec: rename dialog pre-fills current name — shown in description */}
          <DialogDescription>
            {selectedProjectName ? (
              <>
                Renaming{" "}
                <span className="font-medium text-foreground">
                  {selectedProjectName}
                </span>
              </>
            ) : (
              "Enter a new name for this project."
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2 py-2">
          <label className="text-sm font-medium text-foreground" htmlFor="rename-name">
            New name
          </label>
          {/* Input is pre-filled with current name via formState (set in openRenameDialog) */}
          <Input
            id="rename-name"
            ref={inputRef}
            placeholder="New project name"
            value={formState.name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
          />
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={!formState.name.trim() || isLoading}
          >
            {isLoading ? "Renaming…" : "Rename"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Delete Project Dialog ───────────────────────────────────────────────────

interface DeleteProjectDialogProps {
  open: boolean
  isLoading: boolean
  error: string | null
  selectedProjectName: string | null
  onConfirm: UseProjectActionsReturn["handleDelete"]
  onClose: UseProjectActionsReturn["closeDialog"]
}

export function DeleteProjectDialog({
  open,
  isLoading,
  error,
  selectedProjectName,
  onConfirm,
  onClose,
}: DeleteProjectDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Delete Project</DialogTitle>
          {/* Spec: delete dialog shows project name */}
          <DialogDescription>
            {selectedProjectName ? (
              <>
                Are you sure you want to delete{" "}
                <span className="font-medium text-foreground">
                  {selectedProjectName}
                </span>
                ? This action cannot be undone.
              </>
            ) : (
              "Are you sure you want to delete this project? This action cannot be undone."
            )}
          </DialogDescription>
        </DialogHeader>

        {error && (
          <p className="text-sm text-destructive px-0 pb-2">{error}</p>
        )}

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isLoading}
          >
            {isLoading ? "Deleting…" : "Delete Project"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
