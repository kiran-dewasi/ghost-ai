import { Liveblocks as LiveblocksNode } from "@liveblocks/node";

/**
 * Fixed palette of cursor colors.
 * Deterministically assigned per user ID so the color is always the same.
 */
const CURSOR_COLORS = [
  "#E57373", // red
  "#F06292", // pink
  "#BA68C8", // purple
  "#64B5F6", // blue
  "#4DB6AC", // teal
  "#81C784", // green
  "#FFD54F", // amber
  "#FF8A65", // deep orange
  "#A1887F", // brown
  "#90A4AE", // blue-grey
];

/**
 * Deterministically maps a user ID to a consistent cursor color
 * from the fixed palette above.
 */
export function getUserCursorColor(userId: string): string {
  let hash = 0;
  for (let i = 0; i < userId.length; i++) {
    hash = (hash * 31 + userId.charCodeAt(i)) >>> 0;
  }
  return CURSOR_COLORS[hash % CURSOR_COLORS.length];
}

// ---------------------------------------------------------------------------
// Cached Liveblocks node client (singleton)
// ---------------------------------------------------------------------------

declare global {
  // eslint-disable-next-line no-var
  var _liveblocksClient: LiveblocksNode | undefined;
}

function createLiveblocksClient(): LiveblocksNode {
  const secret = process.env.LIVEBLOCKS_SECRET_KEY;
  if (!secret) {
    throw new Error("LIVEBLOCKS_SECRET_KEY is not set in environment variables.");
  }
  return new LiveblocksNode({ secret });
}

/**
 * Returns a cached Liveblocks node client.
 * In development, the client is stored on `global` to survive hot reloads.
 */
const liveblocks: LiveblocksNode =
  process.env.NODE_ENV === "production"
    ? createLiveblocksClient()
    : (global._liveblocksClient ??= createLiveblocksClient());

export default liveblocks;
