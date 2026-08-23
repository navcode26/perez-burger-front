import { useState, useEffect } from 'react'
import {
  X,
  Timer,
  Receipt,
  Printer,
  MessageCircle,
  Pencil,
  ArrowRight,
  RotateCcw,
  Trash2,
  Phone,
  AlertTriangle,
  MessageSquare,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { statusMeta, type BoardOrder } from '@/lib/data'
import { useApp } from '@/lib/store'
import { OrderPrintModal } from './modals/order-print-modal'
import { OrderEditModal } from './modals/order-edit-modal'

const estadoBadge: Record<BoardOrder['status'], string> = {
  pend: 'bg-slate-100 text-slate-800 border-slate-300',
  prep: 'bg-amber-100 text-amber-900 border-amber-300',
  listo: 'bg-blue-100 text-blue-900 border-blue-300',
  entre: 'bg-emerald-100 text-emerald-900 border-emerald-300',
}

const estadoStrip: Record<BoardOrder['status'], string> = {
  pend: 'bg-slate-400',
  prep: 'bg-amber-100 border-b border-amber-200',
  listo: 'bg-blue-600',
  entre: 'bg-emerald-600',
}

type Props = {
  order: BoardOrder | null
  onClose: () => void
  onAdvance?: (id: string) => void
}

export function OrderDetailPanel({ order, onClose, onAdvance }: Props) {
  const { updateOrderStatus, deleteOrder } = useApp()
  const [printMode, setPrintMode] = useState<'ticket' | 'comanda' | null>(null)
  const [editOpen, setEditOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && order) {
        if (confirmDelete) {
          setConfirmDelete(false)
        } else {
          onClose()
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [order, onClose, confirmDelete])

  useEffect(() => {
    setConfirmDelete(false)
  }, [order])

  const meta = order ? statusMeta[order.status] : null

  const handleWhatsApp = () => {
    if (!order) return

    let phone = order.phone?.replace(/[^0-9]/g, '') || ''
    if (!phone) {
      const inputPhone = window.prompt(
        'Ingresa el número de WhatsApp del cliente (con código de país/área, ej: 54911...):',
      )
      if (!inputPhone) return
      phone = inputPhone.replace(/[^0-9]/g, '')
    }

    let message = ''
    switch (order.status) {
      case 'pend':
        message = `¡Hola ${order.name}! Recibimos tu pedido ${order.num} (${order.detail}) para retirar a las ${order.time}. Total: ${order.total}. Te avisaremos apenas esté listo.`
        break
      case 'prep':
        message = `¡Hola ${order.name}! Tu pedido ${order.num} ya está en preparación en la cocina de Perez's Burger.`
        break
      case 'listo':
        message = `¡Hola ${order.name}! Tu pedido ${order.num} ya está LISTO para retirar (${order.time}) en Perez's Burger. ¡Te esperamos!`
        break
      case 'entre':
        message = `¡Muchas gracias ${order.name} por tu compra en Perez's Burger! Que disfrutes tu comida.`
        break
    }

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
    window.open(url, '_blank')
  }

  return (
    <>
      {/* Backdrop with blur for both desktop and mobile */}
      {order && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[3px] transition-opacity animate-in fade-in duration-200"
          onClick={onClose}
          aria-label="Cerrar detalle"
        />
      )}

      <div
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-[340px] sm:max-w-[380px] flex-col border-l border-line bg-paper shadow-2xl transition-transform duration-200 ease-out',
          order ? 'translate-x-0' : 'translate-x-full pointer-events-none',
        )}
      >
        {order && meta && (
          <>
            {/* Top colored status strip */}
            <div className={cn('h-1.5 w-full transition-colors shrink-0', estadoStrip[order.status])} />

            <div className="flex flex-shrink-0 items-center justify-between border-b border-line bg-cream px-3.5 py-3">
              <div className="inline-flex items-center gap-1 rounded-brand bg-warn-bg px-2.5 py-1 text-[11px] font-bold text-warn">
                <Timer className="h-3 w-3" strokeWidth={2.5} /> {order.time}
              </div>
              <button
                aria-label="Cerrar detalle"
                onClick={onClose}
                className="rounded p-1 text-ink-m transition-colors hover:bg-cream-d hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={2.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5">
              <div className="flex items-center gap-2 mb-0.5">
                <div className="text-[18px] font-black text-ink leading-tight">{order.name}</div>
                <span className="font-mono text-[11px] font-bold text-ink-s bg-cream-d/70 px-1.5 py-0.5 rounded border border-line/60 shrink-0">
                  {order.num}
                </span>
              </div>
              
              {order.phone && (
                <div className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-ink-s">
                  <Phone className="h-3 w-3 text-ink-m" /> {order.phone}
                </div>
              )}

              <div
                className={cn(
                  'mt-2 inline-flex items-center gap-1 rounded-[10px] border px-2.5 py-0.5 text-[11px] font-bold',
                  estadoBadge[order.status],
                )}
              >
                {meta.label}
              </div>

              <div className="my-3 h-px bg-line" />
              <div className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.07em] text-ink-m">
                Detalle del pedido
              </div>

              {order.items && order.items.length > 0 ? (
                <div className="space-y-2">
                  {order.items.map((item, i) => (
                    <div
                      key={item.id || i}
                      className="border-b border-line pb-2 text-[12px] last:border-none last:pb-0"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-ink">
                          {item.qty > 1 ? `${item.qty}× ` : ''}{item.name}
                        </span>
                        <span className="text-ink-s shrink-0 font-medium">
                          ${(item.price * item.qty).toLocaleString('es-AR')}
                        </span>
                      </div>

                      {item.patties && item.patties > 1 && (
                        <div className="text-[10px] text-ink-m">
                          {item.patties === 2 ? 'Doble carne' : item.patties === 3 ? 'Triple carne' : `${item.patties} carnes`}
                        </div>
                      )}

                      {item.comment && (
                        <div className="mt-1 flex items-start gap-1.5 rounded-md border border-line bg-cream-d/40 px-2 py-1 text-[11px] text-ink">
                          <MessageSquare className="h-3 w-3 shrink-0 text-brand mt-0.5" />
                          <span className="font-medium leading-snug">{item.comment}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                order.detail.split(' · ').map((line, i) => (
                  <div
                    key={i}
                    className="flex justify-between border-b border-line py-1 text-[12px] text-ink-s last:border-none"
                  >
                    <span>{line}</span>
                  </div>
                ))
              )}

              <div className="mt-2.5 flex justify-between border-t border-line pt-2.5 text-[13px] font-bold">
                <span>Total</span>
                <span>{order.total}</span>
              </div>

              {order.note && (
                <div className="mt-2.5 flex items-start gap-1.5 rounded-brand border border-warn-b/60 bg-warn-bg px-2.5 py-1.5 text-[11px] font-medium text-warn">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <div>
                    <span className="block text-[9px] font-bold uppercase tracking-wider text-warn/80">Nota general</span>
                    <span>{order.note}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex-shrink-0 border-t border-line px-3.5 py-3 space-y-2">
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setPrintMode('ticket')}
                  className="flex items-center justify-center gap-1.5 rounded-brand border border-line-s bg-transparent px-1 py-1.5 text-[11px] font-semibold text-ink-s transition-colors hover:bg-cream hover:text-ink cursor-pointer"
                >
                  <Receipt className="h-3.5 w-3.5" strokeWidth={2} /> Ticket
                </button>
                <button
                  type="button"
                  onClick={() => setPrintMode('comanda')}
                  className="flex items-center justify-center gap-1.5 rounded-brand border border-line-s bg-transparent px-1 py-1.5 text-[11px] font-semibold text-ink-s transition-colors hover:bg-cream hover:text-ink cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" strokeWidth={2} /> Comanda
                </button>
                <button
                  type="button"
                  onClick={handleWhatsApp}
                  className="flex items-center justify-center gap-1.5 rounded-brand border border-line-s bg-transparent px-1 py-1.5 text-[11px] font-semibold text-ink-s transition-colors hover:bg-ok-bg hover:border-ok-b hover:text-ok cursor-pointer"
                >
                  <MessageCircle className="h-3.5 w-3.5" strokeWidth={2} /> WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  className="flex items-center justify-center gap-1.5 rounded-brand border border-line-s bg-transparent px-1 py-1.5 text-[11px] font-semibold text-ink-s transition-colors hover:bg-cream hover:text-ink cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" strokeWidth={2} /> Editar
                </button>
              </div>

              {/* Botones de Estado: Retroceder y Avanzar */}
              {(meta.prev || meta.next) && (
                <div className="flex items-center gap-2">
                  {meta.prev && (
                    <button
                      type="button"
                      onClick={() => updateOrderStatus(order.id, meta.prev!)}
                      title={`Volver a ${statusMeta[meta.prev].label}`}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-brand border border-line-s bg-cream-d/60 px-2.5 py-2 text-[11px] font-bold text-ink-m transition-all hover:bg-cream hover:text-ink hover:border-ink/30 cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3 shrink-0" strokeWidth={2.5} />
                      <span className="truncate">{meta.prevLabel || 'Volver atrás'}</span>
                    </button>
                  )}

                  {meta.next && (
                    <button
                      type="button"
                      onClick={() => {
                        if (onAdvance) {
                          onAdvance(order.id)
                        } else {
                          updateOrderStatus(order.id, meta.next!)
                        }
                      }}
                      className={cn(
                        'flex flex-1 items-center justify-center gap-1.5 rounded-brand px-3 py-2 text-[11px] font-bold transition-all shadow-xs cursor-pointer',
                        order.status === 'pend' && 'bg-amber-100 text-amber-900 hover:bg-amber-200 border border-amber-300 py-2.5 text-[12px]',
                        order.status === 'prep' && 'bg-blue-600 text-white hover:bg-blue-700',
                        order.status === 'listo' && 'bg-emerald-600 text-white hover:bg-emerald-700',
                      )}
                    >
                      <span className="truncate">{meta.nextLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} />
                    </button>
                  )}
                </div>
              )}

              {/* Botón rojo Cancelar Pedido */}
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="flex w-full items-center justify-center gap-1.5 rounded-brand border border-danger-b/50 bg-danger-bg px-3 py-2 text-[12px] font-bold text-danger hover:bg-danger hover:text-white transition-all cursor-pointer shadow-2xs"
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
                <span>Cancelar pedido</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Modal de confirmación para cancelar pedido */}
      {confirmDelete && order && (
        <div
          className="fixed inset-0 z-[160] flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmDelete(false)
          }}
        >
          <div className="w-full max-w-[340px] rounded-brand border border-line bg-paper p-4 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center gap-2.5 text-danger mb-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-danger-bg shrink-0">
                <Trash2 className="h-4 w-4" />
              </div>
              <div className="text-[14px] font-bold text-ink">¿Cancelar pedido?</div>
            </div>
            <p className="text-[12px] text-ink-s mb-4 leading-relaxed">
              ¿Estás seguro de que deseas cancelar y eliminar el pedido{' '}
              <strong className="text-ink font-bold">{order.num}</strong> de{' '}
              <strong className="text-ink font-bold">{order.name}</strong>? Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="flex-1 rounded-brand border border-line bg-paper py-2 text-[12px] font-bold text-ink-m hover:bg-cream hover:text-ink cursor-pointer transition-colors"
              >
                No, volver
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteOrder(order.id)
                  setConfirmDelete(false)
                  onClose()
                }}
                className="flex-1 rounded-brand bg-danger py-2 text-[12px] font-bold text-white hover:bg-danger/90 cursor-pointer shadow-xs transition-colors"
              >
                Sí, cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {printMode && (
        <OrderPrintModal
          order={order}
          mode={printMode}
          onClose={() => setPrintMode(null)}
        />
      )}

      {editOpen && (
        <OrderEditModal
          order={order}
          onClose={() => setEditOpen(false)}
        />
      )}
    </>
  )
}
