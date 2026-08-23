'use client'

import { useState, useMemo } from 'react'
import { Search, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { type BoardOrder, type OrderStatus, type WindowAvailabilityStatus } from '@/lib/data'
import { OrderSlot } from '@/components/order-slot'
import { OrderDetailPanel } from '@/components/order-detail-panel'
import { OrderPrintModal } from '@/components/modals/order-print-modal'
import { useApp } from '@/lib/store'

const headerStyles: Record<
  WindowAvailabilityStatus,
  {
    headerBg: string
    borderBottom: string
    badge: string
    cardBorder: string
  }
> = {
  disponible: {
    headerBg: 'bg-ok-bg/70',
    borderBottom: 'border-ok-b/60',
    badge: 'bg-ok-bg text-ok border-ok-b',
    cardBorder: 'border-line hover:border-ok-b/60',
  },
  moderado: {
    headerBg: 'bg-warn-bg/85',
    borderBottom: 'border-warn-b/60',
    badge: 'bg-warn-bg text-warn border-warn-b',
    cardBorder: 'border-line hover:border-warn-b/60',
  },
  'casi-llena': {
    headerBg: 'bg-orange-500/[0.08]',
    borderBottom: 'border-orange-500/30',
    badge: 'bg-orange-500/15 text-orange-700 border-orange-500/30',
    cardBorder: 'border-line hover:border-orange-500/40',
  },
  llena: {
    headerBg: 'bg-danger-bg/80',
    borderBottom: 'border-danger-b/60',
    badge: 'bg-danger-bg text-danger border-danger-b',
    cardBorder: 'border-danger-b/40 hover:border-danger-b/70',
  },
}

const legend: { status?: OrderStatus; label: string; color: string }[] = [
  { label: 'Todos', color: 'transparent' },
  { status: 'pend', label: 'Pendientes', color: 'var(--border-s)' },
  { status: 'prep', label: 'En Preparación', color: '#f59e0b' },
  { status: 'listo', label: 'Listos', color: 'var(--blue)' },
  { status: 'entre', label: 'Entregados', color: 'var(--ok)' },
]

export function BoardScreen() {
  const {
    boardBlocks,
    orders,
    updateOrderStatus,
    setActiveTab,
    setSelectedWindowForNewOrder,
  } = useApp()

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<OrderStatus | 'all'>('all')
  const [quickPrintOrder, setQuickPrintOrder] = useState<BoardOrder | null>(null)

  const selected: BoardOrder | null =
    orders.find((o) => o.id === selectedId) ?? null

  const handleFreeSlotClick = (time: string) => {
    setSelectedWindowForNewOrder(time)
    setActiveTab('pedido')
  }

  const handleWhatsApp = (order: BoardOrder) => {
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

  // Filtered blocks based on search and status
  const filteredBlocks = useMemo(() => {
    return boardBlocks.map((block) => {
      const filteredOrders = block.orders.filter((o) => {
        const matchesSearch =
          !searchQuery.trim() ||
          o.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          o.num.toLowerCase().includes(searchQuery.toLowerCase()) ||
          o.detail.toLowerCase().includes(searchQuery.toLowerCase())

        const matchesStatus =
          filterStatus === 'all' || o.status === filterStatus

        return matchesSearch && matchesStatus
      })

      return {
        ...block,
        filteredOrders,
      }
    })
  }, [boardBlocks, searchQuery, filterStatus])

  // Count summaries
  const statusCounts = useMemo(() => {
    return {
      all: orders.length,
      pend: orders.filter((o) => o.status === 'pend').length,
      prep: orders.filter((o) => o.status === 'prep').length,
      listo: orders.filter((o) => o.status === 'listo').length,
      entre: orders.filter((o) => o.status === 'entre').length,
    }
  }, [orders])

  return (
    <div className="flex h-full gap-4">
      <div className="min-w-0 flex-1 overflow-y-auto">
        {/* Controls & Filters */}
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full sm:w-72 md:w-80 shrink-0">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-m" />
            <input
              type="text"
              placeholder="Buscar por cliente o # orden..."
              value={searchQuery}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              suppressHydrationWarning
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-brand border border-line bg-paper pl-8 pr-8 py-1.5 text-[12px] text-ink outline-none transition-colors focus:border-brand"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-m hover:text-ink cursor-pointer"
              >
                <Search className="hidden" />
                <span className="text-[14px] leading-none font-bold">×</span>
              </button>
            )}
          </div>

          {/* Quick status filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            {legend.map((l) => {
              const isActive = (l.status ?? 'all') === filterStatus
              const count = statusCounts[l.status ?? 'all']
              return (
                <button
                  key={l.label}
                  onClick={() => setFilterStatus(l.status ?? 'all')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                    isActive
                      ? 'border-brand bg-brand-light font-bold text-brand'
                      : 'border-line bg-paper text-ink-s hover:bg-cream',
                  )}
                >
                  {l.color !== 'transparent' && (
                    <span
                      className="h-[6px] w-[6px] rounded-full"
                      style={{ background: l.color }}
                    />
                  )}
                  {l.label}
                  <span className="rounded-full bg-cream-d px-1.5 py-0.2 text-[10px] font-bold text-ink-s">
                    {count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Board blocks per time window */}
        {filteredBlocks.length === 0 ? (
          <div className="rounded-[10px] border border-line bg-paper p-8 text-center text-[13px] text-ink-m">
            No hay ventanas horarias configuradas.
          </div>
        ) : (
          filteredBlocks.map((block) => {
            const hStyle = headerStyles[block.status || 'disponible']
            return (
              <div
                key={block.time}
                className={cn(
                  'mb-3 overflow-hidden rounded-[10px] border bg-paper shadow-sm transition-all',
                  hStyle.cardBorder,
                )}
              >
                <div
                  className={cn(
                    'flex items-center justify-between gap-3 border-b px-3.5 py-2.5 transition-colors',
                    hStyle.headerBg,
                    hStyle.borderBottom,
                  )}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="min-w-[44px] text-[14px] font-bold text-ink">
                      {block.time} hs
                    </span>
                    <span
                      className={cn(
                        'rounded-[10px] border px-2.5 py-0.5 text-[10px] font-bold shrink-0',
                        hStyle.badge,
                      )}
                    >
                      {block.label}
                    </span>
                    <div className="hidden sm:flex items-center gap-2">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-cream-d/80">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${block.fill}%`,
                            background: block.fillColor,
                          }}
                        />
                      </div>
                      <span className="text-[10px] font-medium text-ink-m">
                        {block.burgersCount}/{block.capacity}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleFreeSlotClick(block.time)}
                    className="inline-flex items-center gap-1 rounded-brand border border-line-s bg-paper px-2.5 py-1 text-[11px] font-bold text-brand hover:border-brand hover:bg-brand-light cursor-pointer transition-colors shrink-0 shadow-2xs"
                  >
                    <Plus className="h-3 w-3" /> Pedido
                  </button>
                </div>

              <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-2.5 p-3 min-h-[60px] items-stretch">
                {block.filteredOrders.map((o) => (
                  <OrderSlot
                    key={o.id}
                    order={o}
                    active={selectedId === o.id}
                    onClick={() => setSelectedId(o.id)}
                    onAdvance={(id, nextStatus) => updateOrderStatus(id, nextStatus)}
                    onWhatsApp={handleWhatsApp}
                    onPrint={(order) => setQuickPrintOrder(order)}
                  />
                ))}

                {block.filteredOrders.length === 0 && (
                  <div className="col-span-full flex w-full items-center justify-center py-3 text-[11px] text-ink-m">
                    {block.burgersCount >= block.capacity ? (
                      <span className="font-semibold text-danger">
                        Horario completo ({block.capacity}/{block.capacity})
                      </span>
                    ) : (
                      <span className="italic">Sin pedidos asignados para este horario</span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })
      )}
      </div>

      {/* Slide-out or right panel for Order Detail */}
      <OrderDetailPanel
        order={selected}
        onClose={() => setSelectedId(null)}
        onAdvance={(id) => updateOrderStatus(id)}
      />

      {/* Modal de Impresión Rápida desde la Card */}
      {quickPrintOrder && (
        <OrderPrintModal
          order={quickPrintOrder}
          mode="comanda"
          onClose={() => setQuickPrintOrder(null)}
        />
      )}
    </div>
  )
}
