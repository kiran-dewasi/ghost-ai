import { useState, useCallback } from "react"

export type DialogType = "create" | "rename" | "delete" | null

export interface Project {
  id: string
  name: string
  slug: string
  owned: boolean
}

export interface ProjectDialogState {
  open: DialogType
  selectedProject: Project | null
}

export interface ProjectFormState {
  name: string
  slug: string
}

export interface UseProjectDialogsReturn {
  // dialog state
  dialogState: ProjectDialogState
  // form state
  formState: ProjectFormState
  // loading state
  isLoading: boolean
  // actions
  openCreateDialog: () => void
  openRenameDialog: (project: Project) => void
  openDeleteDialog: (project: Project) => void
  closeDialog: () => void
  setName: (name: string) => void
  handleCreate: () => void
  handleRename: () => void
  handleDelete: () => void
  // mock projects
  projects: Project[]
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>
}

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
}

const MOCK_PROJECTS: Project[] = [
  { id: "1", name: "My First Project", slug: "my-first-project", owned: true },
  { id: "2", name: "Design System", slug: "design-system", owned: true },
  { id: "3", name: "Shared Workspace", slug: "shared-workspace", owned: false },
]

export function useProjectDialogs(): UseProjectDialogsReturn {
  const [projects, setProjects] = useState<Project[]>(MOCK_PROJECTS)

  const [dialogState, setDialogState] = useState<ProjectDialogState>({
    open: null,
    selectedProject: null,
  })

  const [formState, setFormState] = useState<ProjectFormState>({
    name: "",
    slug: "",
  })

  const [isLoading, setIsLoading] = useState(false)

  const openCreateDialog = useCallback(() => {
    setFormState({ name: "", slug: "" })
    setDialogState({ open: "create", selectedProject: null })
  }, [])

  const openRenameDialog = useCallback((project: Project) => {
    setFormState({ name: project.name, slug: project.slug })
    setDialogState({ open: "rename", selectedProject: project })
  }, [])

  const openDeleteDialog = useCallback((project: Project) => {
    setFormState({ name: project.name, slug: project.slug })
    setDialogState({ open: "delete", selectedProject: project })
  }, [])

  const closeDialog = useCallback(() => {
    setDialogState({ open: null, selectedProject: null })
    setFormState({ name: "", slug: "" })
  }, [])

  const setName = useCallback((name: string) => {
    setFormState({ name, slug: toSlug(name) })
  }, [])

  const handleCreate = useCallback(() => {
    if (!formState.name.trim()) return
    setIsLoading(true)
    // Mock: add project
    const newProject: Project = {
      id: String(Date.now()),
      name: formState.name.trim(),
      slug: formState.slug || toSlug(formState.name),
      owned: true,
    }
    setProjects((prev) => [...prev, newProject])
    setIsLoading(false)
    closeDialog()
  }, [formState, closeDialog])

  const handleRename = useCallback(() => {
    if (!formState.name.trim() || !dialogState.selectedProject) return
    setIsLoading(true)
    // Mock: rename project
    setProjects((prev) =>
      prev.map((p) =>
        p.id === dialogState.selectedProject!.id
          ? { ...p, name: formState.name.trim(), slug: formState.slug || toSlug(formState.name) }
          : p
      )
    )
    setIsLoading(false)
    closeDialog()
  }, [formState, dialogState.selectedProject, closeDialog])

  const handleDelete = useCallback(() => {
    if (!dialogState.selectedProject) return
    setIsLoading(true)
    // Mock: delete project
    setProjects((prev) => prev.filter((p) => p.id !== dialogState.selectedProject!.id))
    setIsLoading(false)
    closeDialog()
  }, [dialogState.selectedProject, closeDialog])

  return {
    dialogState,
    formState,
    isLoading,
    openCreateDialog,
    openRenameDialog,
    openDeleteDialog,
    closeDialog,
    setName,
    handleCreate,
    handleRename,
    handleDelete,
    projects,
    setProjects,
  }
}
