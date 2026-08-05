import { auth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";

export interface ProjectData {
  id: string;
  name: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Server-side helper — fetches projects owned by the current user
 * and projects shared with them (via ProjectCollaborator by email).
 * Returns { ownedProjects, sharedProjects }.
 *
 * Must be called from a Server Component or Server Action only.
 */
export async function getProjectsForCurrentUser(): Promise<{
  ownedProjects: ProjectData[];
  sharedProjects: ProjectData[];
}> {
  const { userId, sessionClaims } = await auth();

  if (!userId) {
    return { ownedProjects: [], sharedProjects: [] };
  }

  // Primary email from Clerk session claims
  const userEmail =
    (sessionClaims?.email as string | undefined) ?? null;

  const [ownedProjects, sharedProjects] = await Promise.all([
    // Projects owned by this user
    prisma.project.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
    }),

    // Projects where this user is a collaborator (by email)
    userEmail
      ? prisma.project.findMany({
          where: {
            collaborators: {
              some: { email: userEmail },
            },
            // Exclude projects they already own
            NOT: { ownerId: userId },
          },
          orderBy: { createdAt: "desc" },
        })
      : Promise.resolve([]),
  ]);

  return { ownedProjects, sharedProjects };
}
