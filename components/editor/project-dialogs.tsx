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
import { type UseProjectDialogsReturn } from "@/hooks/use-project-dialogs"

// ─── Create Project Dialog ───────────────────────────────────────────────────

interface CreateProjectDialogProps {
  open: boolean
  formState: UseProjectDialogsReturn["formState"]
  isLoading: boolean
  setName: UseProjectDialogsReturn["setName"]
  onConfirm: UseProjectDialogsReturn["handleCreate"]
  onClose: UseProjectDialogsReturn["closeDialog"]
}

export function CreateProjectDialog({
  open,
  formState,
  isLoading,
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
            />
          </div>

          {/* Live slug preview */}
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Slug preview</span>
            <div className="rounded-md bg-muted px-3 py-2 font-mono text-sm text-muted-foreground min-h-[36px] break-all">
              {formState.slug || (
                <span className="opacity-40">slug-will-appear-here</span>
              )}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={!formState.name.trim() || isLoading}
          >
            Create Project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

// ─── Rename Project Dialog ───────────────────────────────────────────────────

interface RenameProjectDialogProps {
  open: boolean
  formState: UseProjectDialogsReturn["formState"]
  isLoading: boolean
  selectedProjectName: string | null
  setName: UseProjectDialogsReturn["setName"]
  onConfirm: UseProjectDialogsReturn["handleRename"]
  onClose: UseProjectDialogsReturn["closeDialog"]
}

export function RenameProjectDialog({
  open,
  formState,
  isLoading,
  selectedProjectName,
  setName,
  onConfirm,
  onClose,
}: RenameProjectDialogProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      // auto-focus with small delay to let dialog animate in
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
          <Input
            id="rename-name"
            ref={inputRef}
            placeholder="New project name"
            value={formState.name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={!formState.name.trim() || isLoading}
          >
            Rename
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
  selectedProjectName: string | null
  onConfirm: UseProjectDialogsReturn["handleDelete"]
  onClose: UseProjectDialogsReturn["closeDialog"]
}

export function DeleteProjectDialog({
  open,
  isLoading,
  selectedProjectName,
  onConfirm,
  onClose,
}: DeleteProjectDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Delete Project</DialogTitle>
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

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isLoading}
          >
            Delete Project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
