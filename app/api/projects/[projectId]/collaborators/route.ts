import { auth } from "@clerk/nextjs/server";
import { clerkClient } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

type Params = { params: Promise<{ projectId: string }> };

// ─── GET /api/projects/[projectId]/collaborators ─────────────────────────────
// Returns all collaborators enriched with Clerk user data (name + avatar).
// Accessible to owner and collaborators.

export async function GET(_req: NextRequest, { params }: Params) {
  const { userId, sessionClaims } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await params;
  const userEmail = (sessionClaims?.email as string | undefined) ?? null;

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Must be owner or collaborator
  const isOwner = project.ownerId === userId;
  if (!isOwner && userEmail) {
    const collab = await prisma.projectCollaborator.findFirst({
      where: { projectId, email: userEmail },
    });
    if (!collab) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  } else if (!isOwner) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const collaborators = await prisma.projectCollaborator.findMany({
    where: { projectId },
    orderBy: { createdAt: "asc" },
  });

  // Enrich with Clerk data (name + avatar) where possible
  const client = await clerkClient();
  const enriched = await Promise.all(
    collaborators.map(async (c) => {
      try {
        const users = await client.users.getUserList({
          emailAddress: [c.email],
          limit: 1,
        });
        const clerkUser = users.data[0] ?? null;
        return {
          id: c.id,
          projectId: c.projectId,
          email: c.email,
          createdAt: c.createdAt,
          displayName: clerkUser
            ? [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || c.email
            : null,
          avatarUrl: clerkUser?.imageUrl ?? null,
        };
      } catch {
        // Clerk lookup failed — fall back to email only
        return {
          id: c.id,
          projectId: c.projectId,
          email: c.email,
          createdAt: c.createdAt,
          displayName: null,
          avatarUrl: null,
        };
      }
    })
  );

  return NextResponse.json({ collaborators: enriched, isOwner });
}

// ─── POST /api/projects/[projectId]/collaborators ────────────────────────────
// Invite a collaborator by email. Owner only.

export async function POST(req: NextRequest, { params }: Params) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { projectId } = await params;

  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (project.ownerId !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const email: string = (body.email ?? "").trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  // Prevent owner from inviting themselves
  const client = await clerkClient();
  const ownerUsers = await client.users.getUserList({ userId: [userId], limit: 1 });
  const ownerEmails = ownerUsers.data[0]?.emailAddresses.map((e) => e.emailAddress) ?? [];
  if (ownerEmails.includes(email)) {
    return NextResponse.json(
      { error: "You cannot invite yourself" },
      { status: 400 }
    );
  }

  try {
    const collaborator = await prisma.projectCollaborator.create({
      data: { projectId, email },
    });
    return NextResponse.json(collaborator, { status: 201 });
  } catch {
    // Unique constraint violation = already invited
    return NextResponse.json(
      { error: "This email is already a collaborator" },
      { status: 409 }
    );
  }
}
