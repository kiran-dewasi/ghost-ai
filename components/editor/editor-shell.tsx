"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { EditorNavbar } from "@/components/editor/editor-navbar"
import { ProjectSidebar } from "@/components/editor/project-sidebar"
import {
  CreateProjectDialog,
  RenameProjectDialog,
  DeleteProjectDialog,
} from "@/components/editor/project-dialogs"
import { Button } from "@/components/ui/button"
import { useProjectActions } from "@/hooks/use-project-actions"
import type { Project } from "@/hooks/use-project-actions"

interface EditorShellProps {
  ownedProjects: Project[]
  sharedProjects: Project[]
}

/**
 * Client shell — owns all interactive state (sidebar open/close, dialogs).
 * Receives server-fetched project lists as props.
 */
export function EditorShell({ ownedProjects, sharedProjects }: EditorShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

  const toggleSidebar = () => setIsSidebarOpen((v) => !v)
  const closeSidebar = () => setIsSidebarOpen(false)

  const {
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
  } = useProjectActions()

  return (
    <div className="min-h-screen bg-background text-foreground">
      <EditorNavbar isSidebarOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />

      <ProjectSidebar
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
        ownedProjects={ownedProjects}
        sharedProjects={sharedProjects}
        onOpenCreate={openCreateDialog}
        onOpenRename={openRenameDialog}
        onOpenDelete={openDeleteDialog}
      />

      {/* Main content area */}
      <main className="pt-14 h-screen transition-all duration-300">
        <div className="flex flex-col items-center justify-center h-full gap-6">
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">
            Create a project or open an existing one
          </h1>
          <p className="text-muted-foreground text-base">
            Start a new architecture workspace, or choose a project from the sidebar.
          </p>
          <Button size="lg" className="gap-2" onClick={openCreateDialog}>
            <Plus className="h-5 w-5" />
            New Project
          </Button>
        </div>
      </main>

      {/* Dialogs */}
      <CreateProjectDialog
        open={dialogState.open === "create"}
        formState={formState}
        isLoading={isLoading}
        error={error}
        setName={setName}
        onConfirm={handleCreate}
        onClose={closeDialog}
      />
      <RenameProjectDialog
        open={dialogState.open === "rename"}
        formState={formState}
        isLoading={isLoading}
        error={error}
        selectedProjectName={dialogState.selectedProject?.name ?? null}
        setName={setName}
        onConfirm={handleRename}
        onClose={closeDialog}
      />
      <DeleteProjectDialog
        open={dialogState.open === "delete"}
        isLoading={isLoading}
        error={error}
        selectedProjectName={dialogState.selectedProject?.name ?? null}
        onConfirm={handleDelete}
        onClose={closeDialog}
      />
    </div>
  )
}
