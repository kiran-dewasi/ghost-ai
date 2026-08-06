import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export interface ClerkIdentity {
  userId: string;
  email: string | null;
}

/**
 * Returns the current Clerk userId and primary email from the session.
 * Returns null if the user is not authenticated.
 *
 * Must be called from a Server Component or Server Action only.
 */
export async function getCurrentClerkIdentity(): Promise<ClerkIdentity | null> {
  const { userId, sessionClaims } = await auth();

  if (!userId) return null;

  const email = (sessionClaims?.email as string | undefined) ?? null;

  return { userId, email };
}

/**
 * Checks whether the given user (by userId or email) has access to the
 * specified project — either as owner or collaborator.
 *
 * Returns the project record if accessible, or null otherwise.
 *
 * Must be called from a Server Component or Server Action only.
 */
export async function checkProjectAccess(
  projectId: string,
  userId: string,
  email: string | null
) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
  });

  if (!project) return null;

  // Owner check
  if (project.ownerId === userId) return project;

  // Collaborator check (by email)
  if (email) {
    const collaborator = await prisma.projectCollaborator.findFirst({
      where: { projectId, email },
    });
    if (collaborator) return project;
  }

  return null;
}
