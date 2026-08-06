"use client"

import { KeyboardEvent } from "react"
import { Copy, Check, UserMinus, Loader2, Users } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useShareDialog } from "@/hooks/use-share-dialog"

interface ShareDialogProps {
  open: boolean
  onClose: () => void
  projectId: string
  projectName: string
}

export function ShareDialog({
  open,
  onClose,
  projectId,
  projectName,
}: ShareDialogProps) {
  const {
    collaborators,
    isOwner,
    isLoading,
    error,
    inviteEmail,
    isInviting,
    inviteError,
    copied,
    setInviteEmail,
    handleInvite,
    handleRemove,
    handleCopyLink,
  } = useShareDialog(projectId, open)

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inviteEmail.trim()) {
      handleInvite()
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Share &quot;{projectName}&quot;
          </DialogTitle>
          <DialogDescription>
            {isOwner
              ? "Invite collaborators by email or copy the project link."
              : "People with access to this project."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-5">
          {/* ── Copy Link ───────────────────────────────────────────── */}
          <div className="flex items-center gap-2">
            <Input
              readOnly
              value={`${typeof window !== "undefined" ? window.location.origin : ""}/editor/${projectId}`}
              className="text-xs text-muted-foreground font-mono flex-1"
              aria-label="Project link"
            />
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 gap-1.5 min-w-[90px]"
              onClick={handleCopyLink}
              id="share-copy-link-btn"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-green-500" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </>
              )}
            </Button>
          </div>

          {/* ── Invite (owner only) ─────────────────────────────────── */}
          {isOwner && (
            <div className="flex flex-col gap-2">
              <label
                className="text-sm font-medium text-foreground"
                htmlFor="share-invite-email"
              >
                Invite by email
              </label>
              <div className="flex gap-2">
                <Input
                  id="share-invite-email"
                  type="email"
                  placeholder="colleague@example.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  onKeyDown={handleKeyDown}
                  disabled={isInviting}
                  className="flex-1"
                />
                <Button
                  onClick={handleInvite}
                  disabled={!inviteEmail.trim() || isInviting}
                  size="sm"
                  id="share-invite-btn"
                >
                  {isInviting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Invite"
                  )}
                </Button>
              </div>
              {inviteError && (
                <p className="text-sm text-destructive">{inviteError}</p>
              )}
            </div>
          )}

          {/* ── Collaborator List ───────────────────────────────────── */}
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-foreground">
              {collaborators.length === 0
                ? "No collaborators yet"
                : `Collaborators (${collaborators.length})`}
            </span>

            {isLoading ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
              </div>
            ) : error ? (
              <p className="text-sm text-destructive">{error}</p>
            ) : collaborators.length > 0 ? (
              <ScrollArea className="max-h-52">
                <div className="flex flex-col gap-1 pr-3">
                  {collaborators.map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between rounded-md px-2 py-2 hover:bg-bg-subtle transition-colors group"
                    >
                      {/* Avatar + name/email */}
                      <div className="flex items-center gap-3 min-w-0">
                        {c.avatarUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={c.avatarUrl}
                            alt={c.displayName ?? c.email}
                            className="h-8 w-8 rounded-full object-cover shrink-0"
                          />
                        ) : (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-primary uppercase">
                            {(c.displayName ?? c.email).charAt(0)}
                          </div>
                        )}
                        <div className="flex flex-col min-w-0">
                          {c.displayName && (
                            <span className="text-sm font-medium text-foreground truncate">
                              {c.displayName}
                            </span>
                          )}
                          <span className="text-xs text-muted-foreground truncate">
                            {c.email}
                          </span>
                        </div>
                      </div>

                      {/* Remove button (owner only) */}
                      {isOwner && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
                          aria-label={`Remove ${c.displayName ?? c.email}`}
                          onClick={() => handleRemove(c.id)}
                          id={`share-remove-${c.id}`}
                        >
                          <UserMinus className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
