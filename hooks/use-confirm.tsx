"use client"

import { useState, useCallback } from "react"

export interface ConfirmOptions {
  title: string
  description?: string
  confirmText?: string
  cancelText?: string
  isDangerous?: boolean
}

/**
 * Hook for confirmation dialogs
 * Returns: [isOpen, showConfirm, confirmAction, isConfirmed]
 */
export function useConfirm() {
  const [isOpen, setIsOpen] = useState(false)
  const [options, setOptions] = useState<ConfirmOptions | null>(null)
  const [resolvePromise, setResolvePromise] = useState<((value: boolean) => void) | null>(null)

  const showConfirm = useCallback((opts: ConfirmOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setOptions(opts)
      setIsOpen(true)
      setResolvePromise(() => resolve)
    })
  }, [])

  const handleConfirm = useCallback(() => {
    resolvePromise?.(true)
    setIsOpen(false)
  }, [resolvePromise])

  const handleCancel = useCallback(() => {
    resolvePromise?.(false)
    setIsOpen(false)
  }, [resolvePromise])

  return { isOpen, options, showConfirm, handleConfirm, handleCancel }
}

export interface ConfirmDialogProps {
  isOpen: boolean
  options: ConfirmOptions | null
  onConfirm: () => void
  onCancel: () => void
}

/**
 * Confirmation Dialog Component
 * Usage:
 * const { isOpen, options, showConfirm, handleConfirm, handleCancel } = useConfirm()
 * const confirmed = await showConfirm({ title: "Delete?", isDangerous: true })
 */
export function ConfirmDialog({ isOpen, options, onConfirm, onCancel }: ConfirmDialogProps) {
  if (!isOpen || !options) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm rounded-lg border border-border bg-card p-6 shadow-lg md:max-w-md">
        <h2 className="text-lg font-bold text-foreground">{options.title}</h2>
        {options.description && (
          <p className="mt-2 text-sm text-muted-foreground">{options.description}</p>
        )}
        <div className="mt-6 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
          >
            {options.cancelText ?? "Cancel"}
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium text-white transition-colors ${
              options.isDangerous
                ? "bg-destructive hover:bg-destructive/90"
                : "bg-primary hover:bg-primary/90"
            }`}
          >
            {options.confirmText ?? "Confirm"}
          </button>
        </div>
      </div>
    </div>
  )
}
