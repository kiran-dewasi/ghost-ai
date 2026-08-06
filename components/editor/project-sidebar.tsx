"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, X, Pencil, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { type Project, type UseProjectActionsReturn } from "@/hooks/use-project-actions"

interface ProjectSidebarProps {
  isOpen: boolean
  onClose: () => void
  ownedProjects: Project[]
  sharedProjects: Project[]
  onOpenCreate: UseProjectActionsReturn["openCreateDialog"]
  onOpenRename: UseProjectActionsReturn["openRenameDialog"]
  onOpenDelete: UseProjectActionsReturn["openDeleteDialog"]
  /** ID of the currently open workspace room — highlighted in the list */
  activeRoomId?: string
}

function ProjectItem({
  project,
  onRename,
  onDelete,
  isActive,
}: {
  project: Project
  onRename: (p: Project) => void
  onDelete: (p: Project) => void
  isActive?: boolean
}) {
  return (
    <div className={cn(
      "group flex items-center justify-between rounded-md px-1 py-1 transition-colors",
      isActive ? "bg-primary/10 border border-primary/30" : "hover:bg-bg-subtle"
    )}>
      {/* Clickable project name — navigates to workspace */}
      <Link
        href={`/editor/${project.id}`}
        className="flex-1 truncate text-sm text-foreground px-2 py-1 rounded hover:text-primary transition-colors"
      >
        {project.name}
      </Link>

      {/* Only show actions for owned projects */}
      {project.owned && (
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            aria-label={`Rename ${project.name}`}
            onClick={() => onRename(project)}
          >
            <Pencil className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-destructive hover:text-destructive"
            aria-label={`Delete ${project.name}`}
            onClick={() => onDelete(project)}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </div>
  )
}

export function ProjectSidebar({
  isOpen,
  onClose,
  ownedProjects,
  sharedProjects,
  onOpenCreate,
  onOpenRename,
  onOpenDelete,
  activeRoomId,
}: ProjectSidebarProps) {
  return (
    <>
      {/* Mobile backdrop scrim */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/50 backdrop-blur-sm md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed left-0 top-14 bottom-0 w-64 bg-background border-r border-border z-30 transition-transform duration-300 ease-in-out flex flex-col",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-semibold">Projects</h2>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close sidebar">
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex-1 overflow-hidden p-4">
          <Tabs defaultValue="my-projects" className="h-full flex flex-col">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="my-projects">My Projects</TabsTrigger>
              <TabsTrigger value="shared">Shared</TabsTrigger>
            </TabsList>

            <TabsContent value="my-projects" className="flex-1 mt-4 overflow-y-auto">
              {ownedProjects.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-sm border-2 border-dashed border-border rounded-lg p-8 text-center">
                  No projects found. Create one to get started.
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  {ownedProjects.map((project) => (
                    <ProjectItem
                      key={project.id}
                      project={project}
                      onRename={onOpenRename}
                      onDelete={onOpenDelete}
                      isActive={activeRoomId === project.id}
                    />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="shared" className="flex-1 mt-4 overflow-y-auto">
              {sharedProjects.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-sm border-2 border-dashed border-border rounded-lg p-8 text-center">
                  No shared projects.
                </div>
              ) : (
                <div className="flex flex-col gap-1">
                  {sharedProjects.map((project) => (
                    <ProjectItem
                      key={project.id}
                      project={project}
                      onRename={onOpenRename}
                      onDelete={onOpenDelete}
                      isActive={activeRoomId === project.id}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border">
          <Button className="w-full gap-2" onClick={onOpenCreate}>
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </div>
      </aside>
    </>
  )
}
