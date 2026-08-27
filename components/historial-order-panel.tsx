'use client'

import { useEffect, useMemo } from 'react'
import { Info, Receipt } from 'lucide-react'
import { type BoardOrder, type OrderStatus, formatPrice } from '@/lib/data'
import { useApp } from '@/lib/store'

// Misma codificación de color que el resto del Historial de pedidos
const statusMeta: Record<OrderStatus, { label: string; color: string; bg: string }> = {
  pend: { label: 'Pendiente', color: '#eab308', bg: '#fef9c3' },
  prep: { label: 'En preparación', color: '#f97316', bg: '#ffedd5' },
  listo: { label: 'Listo', color: '#1a55a0', bg: '#eaf2fc' },
  entre: { label: 'Entregado', color: '#27ae60', bg: '#e8f5ec' },
}

function formatDate(iso?: string) {
  const d = iso ? new Date(iso) : new Date()
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
  return `${d.getDate()} ${months[d.getMonth()]}`
}

type Props = {
  order: BoardOrder | null
  onClose: () => void
}

export function HistorialOrderPanel({ order, onClose }: Props) {
  const { products } = useApp()

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && order) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [order, onClose])

  const meta = order ? statusMeta[order.status] : null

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

  return (
    <>
      {order && (
        <div
          className="fixed inset-x-0 top-20 bottom-0 z-40 bg-black/20 animate-in fade-in duration-150"
          onClick={onClose}
          aria-label="Cerrar panel de pedido"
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
        {order && meta && (
          <div className="flex-1 overflow-y-auto" style={{ padding: '24px' }}>
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-[21px] font-semibold leading-tight" style={{ color: '#111827' }}>
                Pedido {order.num}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar"
                className="flex h-5 w-5 shrink-0 items-center justify-center text-[20px] leading-none cursor-pointer hover:opacity-70"
                style={{ color: '#6B7280' }}
              >
                ×
              </button>
            </div>

            {/* Badge de estado */}
            <span
              className="mt-2.5 inline-block rounded-full px-2.5 py-0.5 text-[12px] font-semibold"
              style={{ color: meta.color, background: meta.bg }}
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
                <div className="flex items-center justify-between gap-3">
                  <span style={{ color: '#6B7280' }}>Ventana</span>
                  <span className="text-right font-medium" style={{ color: '#111827' }}>
                    {order.time} hs
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span style={{ color: '#6B7280' }}>Estado</span>
                  <span className="text-right font-medium" style={{ color: meta.color }}>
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
                      {/* Nombre del producto + subtotal */}
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-[13px] font-medium" style={{ color: '#111827' }}>
                          {item.name}
                        </span>
                        <span className="shrink-0 text-[13px] font-semibold" style={{ color: '#111827' }}>
                          {formatPrice(item.price * item.qty)}
                        </span>
                      </div>
                      {/* Cantidad x precio unitario */}
                      <div className="mt-0.5 flex items-center justify-between gap-3 text-[12px]" style={{ color: '#6B7280' }}>
                        <span>Cant.: {item.qty}</span>
                        <span>Precio: {formatPrice(item.price)}</span>
                      </div>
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
            </div>
          </div>
        )}
      </div>
    </>
  )
}
