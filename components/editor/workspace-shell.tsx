"use client"

import { useState } from "react"
import Link from "next/link"
import { Share2, MessageSquare, PanelLeftClose, PanelLeftOpen, Pencil } from "lucide-react"
import { UserButton } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { ProjectSidebar } from "@/components/editor/project-sidebar"
import {
  CreateProjectDialog,
  RenameProjectDialog,
  DeleteProjectDialog,
} from "@/components/editor/project-dialogs"
import { ShareDialog } from "@/components/editor/share-dialog"
import { useProjectActions } from "@/hooks/use-project-actions"
import type { Project } from "@/hooks/use-project-actions"

interface WorkspaceShellProps {
  projectName: string
  roomId: string
  ownedProjects: Project[]
  sharedProjects: Project[]
  isOwner: boolean
}

/**
 * WorkspaceShell — client shell for the /editor/[roomId] workspace.
 * Owns all interactive state (sidebar, AI panel, dialogs).
 * No real canvas, Liveblocks, or AI chat logic — placeholder only.
 */
export function WorkspaceShell({
  projectName,
  roomId,
  ownedProjects,
  sharedProjects,
  isOwner,
}: WorkspaceShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [isAIPanelOpen, setIsAIPanelOpen] = useState(false)
  const [isShareOpen, setIsShareOpen] = useState(false)

  const toggleSidebar = () => setIsSidebarOpen((v) => !v)
  const closeSidebar = () => setIsSidebarOpen(false)
  const toggleAIPanel = () => setIsAIPanelOpen((v) => !v)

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
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* ── Top Navbar ─────────────────────────────────────────────────────── */}
      <header className="fixed left-0 right-0 top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-background px-4">
        {/* Left: sidebar toggle + project name */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
          >
            {isSidebarOpen ? (
              <PanelLeftClose className="h-5 w-5" />
            ) : (
              <PanelLeftOpen className="h-5 w-5" />
            )}
          </Button>

          <Link
            href="/editor"
            className="text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Editor
          </Link>
          <span className="text-sm text-muted-foreground">/</span>
          <span className="max-w-xs truncate text-sm font-medium text-foreground">
            {projectName}
          </span>
        </div>

        {/* Right: share button, AI toggle, user avatar */}
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={() => setIsShareOpen(true)}
            id="workspace-share-btn"
          >
            <Share2 className="h-4 w-4" />
            Share
          </Button>
          <Button
            variant={isAIPanelOpen ? "secondary" : "ghost"}
            size="icon"
            onClick={toggleAIPanel}
            aria-label="Toggle AI sidebar"
          >
            <MessageSquare className="h-5 w-5" />
          </Button>
          <UserButton />
        </div>
      </header>

      {/* ── Body (below navbar) ─────────────────────────────────────────── */}
      <div className="flex flex-1 pt-14">
        {/* Left: ProjectSidebar (current room highlighted) */}
        <ProjectSidebar
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
          ownedProjects={ownedProjects}
          sharedProjects={sharedProjects}
          onOpenCreate={openCreateDialog}
          onOpenRename={openRenameDialog}
          onOpenDelete={openDeleteDialog}
          activeRoomId={roomId}
        />

        {/* Centre: canvas placeholder — fills remaining space */}
        <main
          className="flex flex-1 flex-col items-center justify-center gap-4 bg-[#0a0a0a] transition-all duration-300"
          style={{
            marginLeft: isSidebarOpen ? "16rem" : "0",
            marginRight: isAIPanelOpen ? "20rem" : "0",
          }}
        >
          <div className="flex flex-col items-center gap-3 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-bg-subtle">
              <Pencil className="h-6 w-6 text-muted-foreground" />
            </div>
            <h1 className="text-xl font-semibold text-foreground">
              {projectName}
            </h1>
            <p className="text-sm text-muted-foreground">
              Canvas coming soon — workspace shell is live.
            </p>
          </div>
        </main>

        {/* Right: AI chat sidebar placeholder */}
        {isAIPanelOpen && (
          <aside className="fixed right-0 top-14 bottom-0 w-80 border-l border-border bg-background z-30 flex flex-col">
            <div className="flex items-center justify-between border-b border-border p-4">
              <span className="text-sm font-semibold">AI Chat</span>
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleAIPanel}
                aria-label="Close AI panel"
              >
                <MessageSquare className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex flex-1 items-center justify-center p-4 text-center">
              <p className="text-sm text-muted-foreground">
                AI chat coming soon.
              </p>
            </div>
          </aside>
        )}
      </div>

      {/* ── Dialogs ─────────────────────────────────────────────────────── */}
      <ShareDialog
        open={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        projectId={roomId}
        projectName={projectName}
      />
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

