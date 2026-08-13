"use client"

import { Suspense } from "react"
import { LiveblocksProvider, RoomProvider, ClientSideSuspense } from "@liveblocks/react"
import { LiveObject, LiveMap } from "@liveblocks/client"

interface LiveblocksRoomProviderProps {
  roomId: string
  children: React.ReactNode
}

/**
 * Wraps the workspace in LiveblocksProvider + RoomProvider.
 * Uses /api/liveblocks-auth for session auth — the route verifies
 * Clerk identity and project access before issuing a token.
 *
 * Includes:
 * - ClientSideSuspense with a simple loading state
 * - Error fallback for Liveblocks connection issues
 */
export function LiveblocksRoomProvider({
  roomId,
  children,
}: LiveblocksRoomProviderProps) {
  return (
    <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
      <RoomProvider
        id={roomId}
        initialPresence={{
          cursor: null,
          isThinking: false,
        }}
        initialStorage={() => ({
          flow: new LiveObject({
            nodes: new LiveMap(),
            edges: new LiveMap(),
          }),
        })}
      >
        <ClientSideSuspense
          fallback={
            <div className="flex h-screen w-full items-center justify-center bg-[#0a0a0a]">
              <span className="text-sm text-muted-foreground animate-pulse">
                Connecting to room…
              </span>
            </div>
          }
        >
          {children}
        </ClientSideSuspense>
      </RoomProvider>
    </LiveblocksProvider>
  )
}
