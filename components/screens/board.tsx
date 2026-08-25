'use client'

import { useState, useMemo, useEffect } from 'react'
import { Search, Plus, Columns3, LayoutList } from 'lucide-react'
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

const VIEW_MODE_KEY = 'pedidos_view_mode'
type ViewMode = 'columns' | 'list'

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
  const [viewMode, setViewModeState] = useState<ViewMode>('list')
  const [isDesktop, setIsDesktop] = useState(true)

  // Load persisted view mode preference on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(VIEW_MODE_KEY)
      if (stored === 'columns' || stored === 'list') setViewModeState(stored)
    } catch {
      // localStorage unavailable — keep default
    }
  }, [])

  // Below the tablet/mobile breakpoint (<1024px) the view is forced to list,
  // regardless of the stored/selected preference
  useEffect(() => {
    const mql = window.matchMedia('(min-width: 1024px)')
    setIsDesktop(mql.matches)
    const handleChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches)
    mql.addEventListener('change', handleChange)
    return () => mql.removeEventListener('change', handleChange)
  }, [])

  const effectiveViewMode: ViewMode = isDesktop ? viewMode : 'list'

  const setViewMode = (mode: ViewMode) => {
    setViewModeState(mode)
    try {
      localStorage.setItem(VIEW_MODE_KEY, mode)
    } catch {
      // localStorage unavailable — ignore
    }
  }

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
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col',
          effectiveViewMode === 'columns' ? 'overflow-x-visible overflow-y-hidden' : 'overflow-y-auto',
        )}
      >
        {/* Controls & Filters */}
        <div className="mb-4 flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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

          <div className="flex flex-wrap items-center gap-3">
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
                      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-medium transition-colors cursor-pointer',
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

            {/* View mode toggle — only relevant on desktop; tablet/mobile is always list view */}
            <div className="hidden shrink-0 overflow-hidden rounded-brand border border-[#e0dbd0] lg:flex">
              <button
                type="button"
                aria-label="Vista en columnas"
                aria-pressed={viewMode === 'columns'}
                onClick={() => setViewMode('columns')}
                className={cn(
                  'flex h-7 w-8 items-center justify-center transition-colors cursor-pointer',
                  viewMode === 'columns'
                    ? 'bg-[#2c2c2a] text-white'
                    : 'bg-white text-ink-m hover:bg-cream',
                )}
              >
                <Columns3 className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
              <button
                type="button"
                aria-label="Vista en lista"
                aria-pressed={viewMode === 'list'}
                onClick={() => setViewMode('list')}
                className={cn(
                  'flex h-7 w-8 items-center justify-center border-l border-[#e0dbd0] transition-colors cursor-pointer',
                  viewMode === 'list'
                    ? 'bg-[#2c2c2a] text-white'
                    : 'bg-white text-ink-m hover:bg-cream',
                )}
              >
                <LayoutList className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </div>
          </div>
        </div>

        {/* Board blocks per time window */}
        {filteredBlocks.length === 0 ? (
          <div className="shrink-0 rounded-[10px] border border-line bg-paper p-8 text-center text-[13px] text-ink-m">
            No hay ventanas horarias configuradas.
          </div>
        ) : effectiveViewMode === 'columns' ? (
          <div className="board-columns-scroll flex w-full min-w-0 flex-1 flex-row flex-nowrap gap-2.5 overflow-x-auto overflow-y-hidden scroll-smooth pb-2">
            {filteredBlocks.map((block) => {
              const hStyle = headerStyles[block.status || 'disponible']
              return (
                <div
                  key={block.time}
                  className={cn(
                    'flex h-full w-[260px] min-w-[260px] max-w-[260px] shrink-0 flex-col overflow-hidden rounded-[10px] border bg-paper shadow-sm transition-all',
                    hStyle.cardBorder,
                  )}
                >
                  <div
                    className={cn(
                      'flex w-full shrink-0 flex-col gap-2 overflow-hidden border-b px-3.5 py-2.5 transition-colors',
                      hStyle.headerBg,
                      hStyle.borderBottom,
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <span className="max-w-[55%] truncate whitespace-nowrap text-[14px] font-bold text-ink">
                        {block.time} hs
                      </span>
                      <span
                        className={cn(
                          'max-w-[45%] shrink-0 truncate whitespace-nowrap rounded-[10px] border px-2 py-0.5 text-[10px] font-bold',
                          hStyle.badge,
                        )}
                      >
                        {block.label}
                      </span>
                    </div>
                    <div className="flex w-full items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-cream-d/80">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${block.fill}%`,
                            background: block.fillColor,
                          }}
                        />
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-[10px] font-medium text-ink-m">
                        {block.burgersCount}/{block.capacity}
                      </span>
                    </div>
                    <button
                      onClick={() => handleFreeSlotClick(block.time)}
                      className="inline-flex w-full items-center justify-center gap-1 overflow-hidden rounded-brand border border-line-s bg-paper px-2.5 py-1 text-[11px] font-bold whitespace-nowrap text-brand hover:border-brand hover:bg-brand-light cursor-pointer transition-colors shadow-2xs"
                    >
                      <Plus className="h-3 w-3 shrink-0" /> <span className="truncate">Pedido</span>
                    </button>
                  </div>

                  <div className="board-column-scroll flex w-full min-h-0 flex-1 flex-col gap-2 overflow-x-hidden overflow-y-auto p-2.5">
                    {block.filteredOrders.map((o) => (
                      <div key={o.id} className="w-full box-border">
                        <OrderSlot
                          order={o}
                          active={selectedId === o.id}
                          onClick={() => setSelectedId(o.id)}
                          onAdvance={(id, nextStatus) => updateOrderStatus(id, nextStatus)}
                          onWhatsApp={handleWhatsApp}
                          onPrint={(order) => setQuickPrintOrder(order)}
                        />
                      </div>
                    ))}

                    {block.filteredOrders.length === 0 && (
                      <div className="flex flex-1 items-center justify-center py-3 text-center text-[12px] text-ink-m">
                        {block.burgersCount >= block.capacity ? (
                          <span className="font-semibold text-danger">
                            Completo ({block.capacity}/{block.capacity})
                          </span>
                        ) : (
                          <span className="italic">Sin pedidos</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          filteredBlocks.map((block) => {
            const hStyle = headerStyles[block.status || 'disponible']
            return (
              <div
                key={block.time}
                className={cn(
                  'mb-3 shrink-0 overflow-hidden rounded-[10px] border bg-paper shadow-sm transition-all',
                  hStyle.cardBorder,
                )}
              >
                <div
                  className={cn(
                    'flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b px-3.5 py-2.5 transition-colors',
                    hStyle.headerBg,
                    hStyle.borderBottom,
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="min-w-[44px] text-[14px] font-bold text-ink shrink-0">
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

              <div className="grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-2.5 p-3 min-h-[60px] items-stretch">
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
                  <div className="col-span-full flex w-full items-center justify-center py-3 text-[12px] text-ink-m">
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
