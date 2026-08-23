'use client'

import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react'
import { useApp } from '@/lib/store'
import { cn } from '@/lib/utils'

export function ToastContainer() {
  const { toast, dismissToast } = useApp()

  if (!toast) return null

  const icons = {
    success: <CheckCircle2 className="h-4 w-4 text-ok" />,
    error: <AlertCircle className="h-4 w-4 text-danger" />,
    info: <Info className="h-4 w-4 text-info" />,
  }

  const borders = {
    success: 'border-ok-b bg-ok-bg text-ok',
    error: 'border-danger-b bg-danger-bg text-danger',
    info: 'border-info-b bg-info-bg text-info',
  }

  const type = toast.type ?? 'success'

  return (
    <div className="fixed bottom-4 right-4 z-[200] max-w-sm animate-in fade-in slide-in-from-bottom-3 duration-200">
      <div
        className={cn(
          'flex items-center gap-2.5 rounded-brand border px-3.5 py-2.5 shadow-md bg-paper',
          borders[type],
        )}
      >
        {icons[type]}
        <span className="text-[12px] font-semibold text-ink">{toast.message}</span>
        <button
          onClick={dismissToast}
          aria-label="Cerrar notificación"
          className="ml-2 rounded p-1 text-ink-m hover:bg-black/5 hover:text-ink"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}
