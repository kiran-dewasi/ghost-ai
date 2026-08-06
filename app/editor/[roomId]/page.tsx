import { redirect } from "next/navigation"
import { getCurrentClerkIdentity, checkProjectAccess } from "@/lib/project-access"
import { getProjectsForCurrentUser } from "@/lib/get-projects"
import { AccessDenied } from "@/components/editor/access-denied"
import { WorkspaceShell } from "@/components/editor/workspace-shell"

interface RoomPageProps {
  params: Promise<{ roomId: string }>
}

/**
 * /editor/[roomId] — Server Component.
 *
 * 1. Unauthenticated users are redirected to /sign-in.
 * 2. Users without project access (or non-existent project) see <AccessDenied />.
 * 3. Authorized users see the full workspace shell.
 */
export default async function RoomPage({ params }: RoomPageProps) {
  const { roomId } = await params

  // ── Step 1: Auth check ─────────────────────────────────────────────────────
  const identity = await getCurrentClerkIdentity()
  if (!identity) {
    redirect("/sign-in")
  }

  // ── Step 2: Access check ───────────────────────────────────────────────────
  const project = await checkProjectAccess(roomId, identity.userId, identity.email)
  if (!project) {
    return <AccessDenied />
  }

  // ── Step 3: Fetch sidebar project lists ────────────────────────────────────
  const { ownedProjects, sharedProjects } = await getProjectsForCurrentUser()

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

  // ── Step 4: Render workspace shell ─────────────────────────────────────────
  return (
    <WorkspaceShell
      projectName={project.name}
      roomId={roomId}
      ownedProjects={owned}
      sharedProjects={shared}
      isOwner={project.ownerId === identity.userId}
    />
  )
}
