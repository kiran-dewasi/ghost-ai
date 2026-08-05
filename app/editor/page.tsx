import { getProjectsForCurrentUser } from "@/lib/get-projects"
import { EditorShell } from "@/components/editor/editor-shell"

/**
 * Editor home — Server Component.
 *
 * Fetches owned and shared projects server-side (no client-side fetch on
 * initial load), then passes the data down to the interactive EditorShell.
 */
export default async function EditorPage() {
  const { ownedProjects, sharedProjects } = await getProjectsForCurrentUser()

  // Shape the data to match the Project interface expected by the sidebar/hook
  const owned = ownedProjects.map((p) => ({
    id: p.id,
    name: p.name,
    owned: true as const,
  }))

  const shared = sharedProjects.map((p) => ({
    id: p.id,
    name: p.name,
    owned: false as const,
  }))

  return <EditorShell ownedProjects={owned} sharedProjects={shared} />
}
