'use client'

import { AlertTriangle, ChevronRight, Check, CheckCheck, Printer, MessageCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { BoardOrder, OrderStatus } from '@/lib/data'

const statusConfig: Record<
  OrderStatus,
  {
    label: string
    badge: string
    dot: string
    stripBg: string
    nextAction?: {
      label: string
      nextStatus: OrderStatus
      btnClass: string
      icon: typeof ChevronRight
    }
  }
> = {
  pend: {
    label: 'Pendiente',
    badge: 'bg-slate-100 text-slate-700 border-slate-300 font-semibold',
    dot: 'bg-slate-400',
    stripBg: 'bg-slate-400',
    nextAction: {
      label: 'Preparar',
      nextStatus: 'prep',
      btnClass: 'bg-amber-100 text-amber-900 hover:bg-amber-200 shadow-2xs font-bold border border-amber-300',
      icon: ChevronRight,
    },
  },
  prep: {
    label: 'En Preparación',
    badge: 'bg-amber-100 text-amber-900 border-amber-300 font-semibold',
    dot: 'bg-amber-400',
    stripBg: 'bg-amber-100 border-r border-amber-200',
    nextAction: {
      label: 'Listo',
      nextStatus: 'listo',
      btnClass: 'bg-blue-600 text-white hover:bg-blue-700 shadow-2xs font-bold',
      icon: Check,
    },
  },
  listo: {
    label: 'Listo para retiro',
    badge: 'bg-blue-100 text-blue-900 border-blue-300 font-semibold',
    dot: 'bg-blue-600',
    stripBg: 'bg-blue-600',
    nextAction: {
      label: 'Entregar',
      nextStatus: 'entre',
      btnClass: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-2xs font-bold',
      icon: CheckCheck,
    },
  },
  entre: {
    label: 'Entregado',
    badge: 'bg-emerald-100 text-emerald-900 border-emerald-300 font-semibold',
    dot: 'bg-emerald-600',
    stripBg: 'bg-emerald-600',
  },
}

type Props = {
  order: BoardOrder
  active: boolean
  onClick: () => void
  onAdvance?: (id: string, nextStatus: OrderStatus) => void
  onWhatsApp?: (order: BoardOrder) => void
  onPrint?: (order: BoardOrder) => void
}

export function OrderSlot({
  order,
  active,
  onClick,
  onAdvance,
  onWhatsApp,
  onPrint,
}: Props) {
  const status = statusConfig[order.status] ?? statusConfig.pend
  const nextAction = status.nextAction

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick()
        }
      }}
      className={cn(
        'group relative flex w-full flex-col justify-between gap-2 overflow-hidden rounded-brand border bg-paper p-3 pl-3.5 text-left transition-all hover:border-ink/30 hover:bg-cream/30 focus:outline-none cursor-pointer select-none',
        order.status === 'entre' && 'opacity-65 hover:opacity-100 bg-paper/80',
        active
          ? 'border-brand bg-brand-light/50 ring-2 ring-brand/20 shadow-sm'
          : 'border-line shadow-xs',
      )}
    >
      {/* Franja vertical izquierda: indicador de estado del pedido (gris pendiente, amarillo preparación, azul listo, verde entregado) */}
      <div
        className={cn(
          'absolute inset-y-0 left-0 w-2 transition-all duration-300',
          status.stripBg,
        )}
      />

      {/* Fila Superior: Código del pedido arriba a la izquierda como referencia interna secundaria, Accesos Rápidos y Badge de Estado a la derecha */}
      <div className="flex items-center justify-between gap-2 w-full">
        <span className="font-mono text-[10.5px] font-normal text-ink-m tracking-tight shrink-0 select-all">
          {order.num}
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Accesos rápidos al pasar el mouse */}
          {onPrint && (
            <button
              type="button"
              title="Imprimir comanda rápida"
              aria-label="Imprimir comanda"
              onClick={(e) => {
                e.stopPropagation()
                onPrint(order)
              }}
              className="opacity-0 group-hover:opacity-100 flex h-5 w-5 items-center justify-center rounded text-ink-m hover:bg-cream-dd hover:text-ink transition-opacity cursor-pointer"
            >
              <Printer className="h-3 w-3" />
            </button>
          )}

          {onWhatsApp && (
            <button
              type="button"
              title="Notificar por WhatsApp"
              aria-label="Notificar por WhatsApp"
              onClick={(e) => {
                e.stopPropagation()
                onWhatsApp(order)
              }}
              className="opacity-0 group-hover:opacity-100 flex h-5 w-5 items-center justify-center rounded text-ink-m hover:bg-ok-bg hover:text-ok transition-opacity cursor-pointer"
            >
              <MessageCircle className="h-3 w-3" />
            </button>
          )}

          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium',
              status.badge,
            )}
          >
            <span className={cn('h-1.5 w-1.5 rounded-full', status.dot)} />
            {status.label}
          </span>
        </div>
      </div>

      {/* Nombre y Apellido completo 100% legible (sin recortar) */}
      <div className="text-[14px] font-black text-ink leading-snug break-words">
        {order.name}
      </div>

      {/* Fila Intermedia: Resumen de productos y comentario/nota del pedido */}
      <div className="space-y-1 w-full">
        {order.detail && (
          <div
            title={order.detail}
            className="truncate text-[11px] text-ink-s leading-tight"
          >
            {order.detail}
          </div>
        )}

        {order.note && (
          <div
            title={`Nota: ${order.note}`}
            className="flex items-center gap-1 text-[10.5px] font-medium text-warn truncate bg-warn-bg/60 px-1.5 py-0.5 rounded border border-warn-b/40"
          >
            <AlertTriangle className="h-3 w-3 shrink-0" />
            <span className="truncate">{order.note}</span>
          </div>
        )}
      </div>

      {/* Fila Inferior: Total siempre abajo a la izquierda y Botón de Avance a la derecha */}
      <div className="flex items-center justify-between gap-2 border-t border-line/60 pt-2 text-[12px] w-full">
        <span className="font-extrabold text-[13px] text-ink">
          {order.total}
        </span>

        {/* Botón de Avance de Estado Rápido (1 Clic) */}
        {nextAction && onAdvance && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              onAdvance(order.id, nextAction.nextStatus)
            }}
            className={cn(
              'inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold transition-all cursor-pointer shadow-2xs',
              nextAction.btnClass,
            )}
          >
            <span>{nextAction.label}</span>
            <nextAction.icon className="h-3 w-3" strokeWidth={2.5} />
          </button>
        )}
      </div>
    </div>
  )
}

