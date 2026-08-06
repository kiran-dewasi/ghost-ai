"use client"

import { useState, useCallback, useEffect } from "react"

export interface Collaborator {
  id: string
  projectId: string
  email: string
  createdAt: string
  displayName: string | null
  avatarUrl: string | null
}

interface ShareDialogState {
  collaborators: Collaborator[]
  isOwner: boolean
  isLoading: boolean
  error: string | null
  inviteEmail: string
  isInviting: boolean
  inviteError: string | null
  copied: boolean
}

export function useShareDialog(projectId: string, open: boolean) {
  const [state, setState] = useState<ShareDialogState>({
    collaborators: [],
    isOwner: false,
    isLoading: false,
    error: null,
    inviteEmail: "",
    isInviting: false,
    inviteError: null,
    copied: false,
  })

  // Fetch collaborators whenever the dialog opens
  useEffect(() => {
    if (!open) return

    setState((s) => ({ ...s, isLoading: true, error: null }))

    fetch(`/api/projects/${projectId}/collaborators`)
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok) throw new Error(data.error ?? "Failed to load collaborators")
        setState((s) => ({
          ...s,
          collaborators: data.collaborators,
          isOwner: data.isOwner,
          isLoading: false,
        }))
      })
      .catch((err: Error) => {
        setState((s) => ({ ...s, isLoading: false, error: err.message }))
      })
  }, [open, projectId])

  const setInviteEmail = useCallback((email: string) => {
    setState((s) => ({ ...s, inviteEmail: email, inviteError: null }))
  }, [])

  const handleInvite = useCallback(async () => {
    const email = state.inviteEmail.trim().toLowerCase()
    if (!email) return

    setState((s) => ({ ...s, isInviting: true, inviteError: null }))

    try {
      const res = await fetch(`/api/projects/${projectId}/collaborators`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Failed to invite collaborator")

      // Reload collaborator list
      const listRes = await fetch(`/api/projects/${projectId}/collaborators`)
      const listData = await listRes.json()

      setState((s) => ({
        ...s,
        collaborators: listData.collaborators ?? s.collaborators,
        inviteEmail: "",
        isInviting: false,
      }))
    } catch (err) {
      setState((s) => ({
        ...s,
        isInviting: false,
        inviteError: err instanceof Error ? err.message : "Something went wrong",
      }))
    }
  }, [projectId, state.inviteEmail])

  const handleRemove = useCallback(
    async (collaboratorId: string) => {
      setState((s) => ({ ...s, error: null }))
      try {
        const res = await fetch(
          `/api/projects/${projectId}/collaborators/${collaboratorId}`,
          { method: "DELETE" }
        )
        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.error ?? "Failed to remove collaborator")
        }
        setState((s) => ({
          ...s,
          collaborators: s.collaborators.filter((c) => c.id !== collaboratorId),
        }))
      } catch (err) {
        setState((s) => ({
          ...s,
          error: err instanceof Error ? err.message : "Something went wrong",
        }))
      }
    },
    [projectId]
  )

  const handleCopyLink = useCallback(() => {
    const url = `${window.location.origin}/editor/${projectId}`
    navigator.clipboard.writeText(url).then(() => {
      setState((s) => ({ ...s, copied: true }))
      setTimeout(() => setState((s) => ({ ...s, copied: false })), 2000)
    })
  }, [projectId])

  const reset = useCallback(() => {
    setState((s) => ({
      ...s,
      inviteEmail: "",
      inviteError: null,
      error: null,
      copied: false,
    }))
  }, [])

  return {
    ...state,
    setInviteEmail,
    handleInvite,
    handleRemove,
    handleCopyLink,
    reset,
  }
}
