import { NextRequest, NextResponse } from "next/server";
import liveblocks, { getUserCursorColor } from "@/lib/liveblocks";
import {
  getCurrentClerkIdentity,
  checkProjectAccess,
} from "@/lib/project-access";

export async function POST(request: NextRequest) {
  // 1. Require Clerk authentication
  const identity = await getCurrentClerkIdentity();
  if (!identity) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // 2. Resolve the room / project ID from the request body
  const body = await request.json().catch(() => ({}));
  const roomId: string | undefined = body?.room;

  if (!roomId) {
    return NextResponse.json({ error: "Missing room id" }, { status: 400 });
  }

  // The Liveblocks room ID is the project ID
  const projectId = roomId;

  // 3. Verify project access using the existing access helper
  const project = await checkProjectAccess(
    projectId,
    identity.userId,
    identity.email
  );

  if (!project) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // 4. Build user metadata for the session token
  const cursorColor = getUserCursorColor(identity.userId);

  // Derive display name from session claims (email fallback)
  const displayName =
    identity.email?.split("@")[0] ?? identity.userId;

  // 5. Ensure the room exists in Liveblocks (create only if needed)
  try {
    await liveblocks.getRoom(projectId);
  } catch {
    // Room does not exist — create it
    await liveblocks.createRoom(projectId, {
      defaultAccesses: [],
    });
  }

  // 6. Prepare and return the session token
  const session = liveblocks.prepareSession(identity.userId, {
    userInfo: {
      name: displayName,
      avatar: "",
      cursorColor,
    },
  });

  // Grant full access to this specific room
  session.allow(projectId, session.FULL_ACCESS);

  const { body: sessionBody, status } = await session.authorize();

  return new NextResponse(sessionBody, { status });
}
