import Link from "next/link"
import { Lock } from "lucide-react"

/**
 * AccessDenied — shown when a project is missing or the user is unauthorized.
 * Server-compatible (no client directives).
 */
export function AccessDenied() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background text-foreground">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-bg-subtle">
          <Lock className="h-8 w-8 text-muted-foreground" />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            Access Denied
          </h1>
          <p className="max-w-sm text-sm text-muted-foreground">
            This project doesn&apos;t exist or you don&apos;t have permission to
            view it.
          </p>
        </div>

        <Link
          href="/editor"
          className="mt-2 text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          ← Back to Editor
        </Link>
      </div>
    </div>
  )
}
