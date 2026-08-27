import { useState, useEffect, useMemo } from 'react'
import {
  Info,
  Receipt,
  Printer,
  MessageCircle,
  Pencil,
  ArrowRight,
  RotateCcw,
  Trash2,
  AlertTriangle,
  MessageSquare,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { statusMeta, type BoardOrder, type OrderStatus, formatPrice } from '@/lib/data'
import { useApp } from '@/lib/store'
import { OrderPrintModal } from './modals/order-print-modal'
import { OrderEditModal } from './modals/order-edit-modal'

// Misma codificación de color que el resto de la app (Historial de pedidos, etc.)
const statusColorMeta: Record<OrderStatus, { color: string; bg: string }> = {
  pend: { color: '#eab308', bg: '#fef9c3' },
  prep: { color: '#f97316', bg: '#ffedd5' },
  listo: { color: '#1a55a0', bg: '#eaf2fc' },
  entre: { color: '#27ae60', bg: '#e8f5ec' },
}

function formatDate(iso?: string) {
  const d = iso ? new Date(iso) : new Date()
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  return `${d.getDate()} ${months[d.getMonth()]}`
}

type Props = {
  order: BoardOrder | null
  onClose: () => void
  onAdvance?: (id: string) => void
}

export function OrderDetailPanel({ order, onClose, onAdvance }: Props) {
  const { updateOrderStatus, deleteOrder, products } = useApp()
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
  const colorMeta = order ? statusColorMeta[order.status] : null

  // Fallback: cuando el pedido no tiene items estructurados, parseamos el detail
  // ("2× Cheeseburguer · 2× Miller 330ml") y buscamos el precio en el catálogo.
  const detailLines = useMemo(() => {
    if (!order || (order.items && order.items.length > 0)) return []
    return order.detail.split(' · ').map((part) => {
      const match = part.match(/^(\d+)×\s*(.*)$/)
      const qty = match ? parseInt(match[1], 10) : 1
      const name = match ? match[2].trim() : part.trim()
      // Quita variantes entre paréntesis, ej. "Cheeseburguer (Doble)" → "Cheeseburguer",
      // y hace match parcial (no solo exacto) contra el nombre del producto en el catálogo.
      const cleanName = name.replace(/\s*\([^)]*\)\s*$/, '').trim().toLowerCase()
      const matchedProd = products.find((p) => {
        const pName = p.name.trim().toLowerCase()
        return pName === cleanName || pName.includes(cleanName) || cleanName.includes(pName)
      })
      return { name, qty, price: matchedProd?.price ?? null }
    })
  }, [order, products])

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
          className="fixed inset-x-0 top-20 bottom-0 z-40 bg-black/20 transition-opacity animate-in fade-in duration-200"
          onClick={onClose}
          aria-label="Cerrar detalle"
        />
      )}

      <div
        className="fixed top-20 bottom-0 right-0 z-50 flex w-full max-w-[400px] flex-col bg-white transition-transform duration-200 ease-out"
        style={{
          borderLeft: '1px solid #E5E7EB',
          boxShadow: order ? '-4px 0 16px rgba(0,0,0,0.06)' : 'none',
          transform: order ? 'translateX(0)' : 'translateX(100%)',
          pointerEvents: order ? 'auto' : 'none',
        }}
      >
        {order && meta && colorMeta && (
          <>
            <div className="flex-1 overflow-y-auto" style={{ padding: '24px' }}>
              {/* Header */}
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-[21px] font-semibold leading-tight" style={{ color: '#111827' }}>
                  Pedido {order.num}
                </h2>
                <button
                  type="button"
                  aria-label="Cerrar detalle"
                  onClick={onClose}
                  className="flex h-5 w-5 shrink-0 items-center justify-center text-[20px] leading-none cursor-pointer hover:opacity-70"
                  style={{ color: '#6B7280' }}
                >
                  ×
                </button>
              </div>

              {/* Badge de estado */}
              <span
                className="mt-2.5 inline-block rounded-full px-2.5 py-0.5 text-[12px] font-semibold"
                style={{ color: colorMeta.color, background: colorMeta.bg }}
              >
                {meta.label}
              </span>

              {/* Fecha / hora */}
              <p className="mt-2 text-[12.5px]" style={{ color: '#6B7280' }}>
                {meta.label} el {formatDate(order.createdAt)} a las {order.time} hs
              </p>

              {/* Sección: Información */}
              <div className="mt-5 border-t pt-4" style={{ borderColor: '#E5E7EB' }}>
                <div className="flex items-center gap-1.5">
                  <Info className="h-4 w-4" style={{ color: '#9CA3AF' }} />
                  <h3 className="text-[15px] font-semibold" style={{ color: '#111827' }}>
                    Información
                  </h3>
                </div>
                <div className="mt-2.5 space-y-1.5 text-[13px]">
                  <div className="flex items-center justify-between gap-3">
                    <span style={{ color: '#6B7280' }}>Cliente</span>
                    <span className="truncate text-right font-medium" style={{ color: '#111827' }}>
                      {order.name}
                    </span>
                  </div>
                  {order.phone && (
                    <div className="flex items-center justify-between gap-3">
                      <span style={{ color: '#6B7280' }}>Teléfono</span>
                      <span className="truncate text-right font-medium" style={{ color: '#111827' }}>
                        {order.phone}
                      </span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-3">
                    <span style={{ color: '#6B7280' }}>Ventana</span>
                    <span className="text-right font-medium" style={{ color: '#111827' }}>
                      {order.time} hs
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span style={{ color: '#6B7280' }}>Estado</span>
                    <span className="text-right font-medium" style={{ color: colorMeta.color }}>
                      {meta.label}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sección: Detalle del pedido */}
              <div className="mt-5 border-t pt-4" style={{ borderColor: '#E5E7EB' }}>
                <div className="flex items-center gap-1.5">
                  <Receipt className="h-4 w-4" style={{ color: '#9CA3AF' }} />
                  <h3 className="text-[15px] font-semibold" style={{ color: '#111827' }}>
                    Detalle del pedido
                  </h3>
                </div>

                <div className="mt-2.5">
                  {order.items && order.items.length > 0 ? (
                    order.items.map((item, i) => (
                      <div
                        key={item.id || i}
                        className="border-b py-2.5 first:pt-0 last:border-b-0 last:pb-0"
                        style={{ borderColor: '#E5E7EB' }}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-[13px] font-medium" style={{ color: '#111827' }}>
                            {item.name}
                          </span>
                          <span className="shrink-0 text-[13px] font-semibold" style={{ color: '#111827' }}>
                            {formatPrice(item.price * item.qty)}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center justify-between gap-3 text-[12px]" style={{ color: '#6B7280' }}>
                          <span>Cant.: {item.qty}</span>
                          <span>Precio: {formatPrice(item.price)}</span>
                        </div>

                        {item.patties && item.patties > 1 && (
                          <div className="mt-1 text-[12px]" style={{ color: '#6B7280' }}>
                            {item.patties === 2 ? 'Doble carne' : item.patties === 3 ? 'Triple carne' : `${item.patties} carnes`}
                          </div>
                        )}

                        {item.comment && (
                          <div className="mt-1 flex items-start gap-1.5 rounded-md border border-line bg-cream-d/40 px-2 py-1 text-[12px] text-ink">
                            <MessageSquare className="h-3 w-3 shrink-0 text-brand mt-0.5" />
                            <span className="font-medium leading-snug">{item.comment}</span>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    detailLines.map((line, i) => (
                      <div
                        key={i}
                        className="border-b py-2.5 first:pt-0 last:border-b-0 last:pb-0"
                        style={{ borderColor: '#E5E7EB' }}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-[13px] font-medium" style={{ color: '#111827' }}>
                            {line.qty}× {line.name}
                          </span>
                          <span className="shrink-0 text-[13px] font-semibold" style={{ color: '#111827' }}>
                            {line.price !== null ? formatPrice(line.price * line.qty) : '—'}
                          </span>
                        </div>
                        {line.price !== null && (
                          <div className="mt-0.5 flex items-center justify-between gap-3 text-[12px]" style={{ color: '#6B7280' }}>
                            <span>Cant.: {line.qty}</span>
                            <span>Precio: {formatPrice(line.price)}</span>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>

                <div
                  className="mt-3 flex items-center justify-between border-t pt-3"
                  style={{ borderColor: '#E5E7EB' }}
                >
                  <span className="text-[14px] font-semibold" style={{ color: '#111827' }}>
                    Total
                  </span>
                  <span className="text-[18px] font-bold" style={{ color: '#111827' }}>
                    {order.total}
                  </span>
                </div>

                {order.note && (
                  <div className="mt-3 flex items-start gap-1.5 rounded-brand border border-warn-b/60 bg-warn-bg px-2.5 py-1.5 text-[12px] font-medium text-warn">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[12px] font-bold uppercase tracking-wider text-warn/80">Nota general</span>
                      <span>{order.note}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Importante: botones de acción sin modificar */}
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
              <div className="text-[15px] font-bold text-ink">¿Cancelar pedido?</div>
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
