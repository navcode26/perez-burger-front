'use client'

import React, { useState, useEffect, useMemo } from 'react'
import {
  ShoppingBag,
  Coins,
  TrendingUp,
  Hourglass,
  ChefHat,
  CheckCircle2,
  PackageCheck,
  ArrowRight,
  Trophy,
  Search,
  ScrollText,
  Kanban,
  Clock,
  Download,
  ChevronDown,
  MoreVertical,
  CalendarDays,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useApp } from '@/lib/store'
import { formatPrice, type OrderStatus, type BoardOrder } from '@/lib/data'
import { HistorialOrderPanel } from '@/components/historial-order-panel'

type StatTab = 'historial' | 'estados' | 'ocupacion' | 'tops'
type HistorialFilterId = 'all' | OrderStatus | 'cancelado'

const historialStatusChips: { id: HistorialFilterId; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'pend', label: 'Pendientes' },
  { id: 'prep', label: 'En preparación' },
  { id: 'listo', label: 'Listos' },
  { id: 'entre', label: 'Entregados' },
  { id: 'cancelado', label: 'Cancelados' },
]

const historialFilterLabels: Record<HistorialFilterId, string> = {
  all: 'pedidos totales',
  pend: 'pedidos pendientes',
  prep: 'pedidos en preparación',
  listo: 'pedidos listos',
  entre: 'pedidos entregados',
  cancelado: 'pedidos cancelados',
}

// Codificación de color consistente por estado: Pendiente=amarillo, En preparación=naranja,
// Listo=azul, Entregado=verde, Cancelado=rojo — usada en indicadores, badges y acentos laterales.
const historialRowStatusMeta: Record<
  OrderStatus,
  { label: string; color: string; bg: string; icon: typeof CheckCircle2 }
> = {
  pend: { label: 'Pendiente', color: '#eab308', bg: '#fef9c3', icon: Hourglass },
  prep: { label: 'En preparación', color: '#f97316', bg: '#ffedd5', icon: ChefHat },
  listo: { label: 'Listo', color: '#1a55a0', bg: '#eaf2fc', icon: CheckCircle2 },
  entre: { label: 'Entregado', color: '#27ae60', bg: '#e8f5ec', icon: PackageCheck },
}

const historialChipColors: Record<HistorialFilterId, { color: string; bg: string }> = {
  all: { color: 'var(--text-s)', bg: 'var(--cream-d)' },
  pend: { color: '#eab308', bg: '#fef9c3' },
  prep: { color: '#f97316', bg: '#ffedd5' },
  listo: { color: '#1a55a0', bg: '#eaf2fc' },
  entre: { color: '#27ae60', bg: '#e8f5ec' },
  cancelado: { color: '#dc2626', bg: '#fef2f2' },
}

const historialKpiOrder: { id: OrderStatus; label: string }[] = [
  { id: 'entre', label: 'Entregados' },
  { id: 'pend', label: 'Pendientes' },
  { id: 'prep', label: 'En preparación' },
  { id: 'listo', label: 'Listos' },
]

const statTabs: { id: StatTab; label: string; icon: typeof ScrollText }[] = [
  { id: 'historial', label: 'Historial', icon: ScrollText },
  { id: 'estados', label: 'Estados', icon: Kanban },
  { id: 'ocupacion', label: 'Ocupación', icon: Clock },
  { id: 'tops', label: 'Tops', icon: TrendingUp },
]

// Traffic light helper according to spec:
// libre: < 40% (#2a7a4b)
// moderado: 40-75% (#c27d10)
// por llenarse: 75-99% (#c04a10)
// llena: 100% (#b91c1c)
function getShiftTrafficLight(burgersCount: number, capacity: number) {
  const cap = capacity || 20
  const ratio = burgersCount / cap
  const fillPercent = Math.min(100, Math.round(ratio * 100))

  if (fillPercent >= 100) {
    return {
      status: 'llena' as const,
      label: 'Llena',
      barColor: '#b91c1c',
      badgeBg: 'bg-[#fef2f2] text-[#b91c1c] border-[#fca5a5]',
      fillPercent: 100,
    }
  }
  if (fillPercent >= 75) {
    return {
      status: 'por-llenarse' as const,
      label: 'Por llenarse',
      barColor: '#c04a10',
      badgeBg: 'bg-[#fff4ed] text-[#c04a10] border-[#fdba74]',
      fillPercent,
    }
  }
  if (fillPercent >= 40) {
    return {
      status: 'moderado' as const,
      label: 'Moderado',
      barColor: '#c27d10',
      badgeBg: 'bg-[#fef3c7] text-[#c27d10] border-[#fcd34d]',
      fillPercent,
    }
  }
  return {
    status: 'libre' as const,
    label: 'Libre',
    barColor: '#2a7a4b',
    badgeBg: 'bg-[#e8f5ec] text-[#2a7a4b] border-[#a3d4b0]',
    fillPercent,
  }
}

export function AdminDashboardScreen() {
  const { orders, windows, products, setActiveTab } = useApp()

  // Live timestamp
  const [currentTime, setCurrentTime] = useState<string>('')

  // Tabs del contenedor inferior de información
  const [activeStatTab, setActiveStatTab] = useState<StatTab>('historial')
  const [historialSearch, setHistorialSearch] = useState('')
  const [historialWindowFilter, setHistorialWindowFilter] = useState('all')
  const [historialStatusFilter, setHistorialStatusFilter] = useState<HistorialFilterId>('entre')
  const [showAllHistorial, setShowAllHistorial] = useState(false)
  const [historialSelectedId, setHistorialSelectedId] = useState<string | null>(null)
  const [collapsedWindowGroups, setCollapsedWindowGroups] = useState<Record<string, boolean>>({})
  const todayIso = new Date().toISOString().slice(0, 10)
  const [historialDate, setHistorialDate] = useState(todayIso)

  const toggleWindowGroup = (time: string) => {
    setCollapsedWindowGroups((prev) => ({ ...prev, [time]: !prev[time] }))
  }

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const hours = String(now.getHours()).padStart(2, '0')
      const minutes = String(now.getMinutes()).padStart(2, '0')
      const day = now.getDate()
      const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']
      const monthStr = months[now.getMonth()]
      setCurrentTime(`${hours}:${minutes} · ${day} ${monthStr}`)
    }
    updateTime()
    const timer = setInterval(updateTime, 10000)
    return () => clearInterval(timer)
  }, [])

  // Active windows range for the shift header
  const activeWindows = useMemo(() => {
    return windows
      .filter((w) => w.active !== false)
      .sort((a, b) => (a.time || a.start || '').localeCompare(b.time || b.start || ''))
  }, [windows])

  const shiftRange = useMemo(() => {
    if (activeWindows.length === 0) return '20:00 – 23:00'
    const start = activeWindows[0].time || activeWindows[0].start || '20:00'
    const end = activeWindows[activeWindows.length - 1].time || activeWindows[activeWindows.length - 1].start || '23:00'
    return `${start} – ${end}`
  }, [activeWindows])

  // Total Revenue
  const totalRevenue = useMemo(() => {
    return orders.reduce((sum, o) => {
      if (o.totalAmount && o.totalAmount > 0) return sum + o.totalAmount
      const parsed = parseInt((o.total || '0').replace(/[^0-9]/g, ''), 10)
      return sum + (isNaN(parsed) ? 0 : parsed)
    }, 0)
  }, [orders])

  const totalOrdersCount = orders.length

  // Status counts for 2x2 grid
  const statusCounts = useMemo(() => {
    return {
      pend: orders.filter((o) => o.status === 'pend').length,
      prep: orders.filter((o) => o.status === 'prep').length,
      listo: orders.filter((o) => o.status === 'listo').length,
      entre: orders.filter((o) => o.status === 'entre').length,
    }
  }, [orders])

  // Burger rankings (dynamic from all orders + catalogue)
  const burgerRankings = useMemo(() => {
    // 4 standard burgers of the menu + any burger in catalog
    const standardBurgers = [
      { id: 'p1', name: 'Cheeseburguer', price: 4200 },
      { id: 'p2', name: 'Cheesebacon', price: 4600 },
      { id: 'p3', name: 'Criolla', price: 4400 },
      { id: 'p4', name: 'De la semana', price: 4800 },
    ]

    const counts: Record<string, { id: string; name: string; count: number }> = {}

    // Initialize with standard burgers
    standardBurgers.forEach((b) => {
      counts[b.name.toLowerCase()] = { id: b.id, name: b.name, count: 0 }
    })

    // Also include any catalog item flagged as burger
    products
      .filter((p) => p.isBurger || p.category.toLowerCase() === 'burger')
      .forEach((p) => {
        if (!counts[p.name.toLowerCase()]) {
          counts[p.name.toLowerCase()] = { id: p.id, name: p.name, count: 0 }
        }
      })

    // Count burgers from each order
    orders.forEach((order) => {
      if (order.items && order.items.length > 0) {
        order.items.forEach((item) => {
          const itemLower = item.name.toLowerCase()
          for (const key of Object.keys(counts)) {
            if (itemLower.includes(key) || key.includes(itemLower)) {
              counts[key].count += item.qty
              break
            }
          }
        })
      } else if (order.detail) {
        // Parse detail string, e.g., "3× Criolla · Papas · Alioli"
        const parts = order.detail.split('·').map((s) => s.trim())
        parts.forEach((part) => {
          const match = part.match(/^(\d+)×\s*(.+)$/i)
          const qty = match ? parseInt(match[1], 10) : 1
          const itemName = match ? match[2].trim().toLowerCase() : part.toLowerCase()

          for (const key of Object.keys(counts)) {
            if (
              itemName.includes(key) ||
              key.includes(itemName) ||
              (key.includes('semana') && itemName.includes('semana')) ||
              (key.includes('cheeseburguer') && (itemName.includes('cheeseburger') || itemName.includes('cheese'))) ||
              (key.includes('cheesebacon') && (itemName.includes('bacon') || itemName.includes('cheesebacon')))
            ) {
              counts[key].count += qty
              break
            }
          }
        })
      }
    })

    const list = Object.values(counts).sort((a, b) => b.count - a.count)
    const max = Math.max(...list.map((i) => i.count), 1)

    return list.map((item, index) => ({
      ...item,
      rank: index + 1,
      percentage: Math.max(8, Math.round((item.count / max) * 100)),
    }))
  }, [orders, products])

  // Historial: log de pedidos del turno, filtrado por búsqueda, fecha, ventana y estado
  const historialFilteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus =
        historialStatusFilter === 'all'
          ? true
          : historialStatusFilter === 'cancelado'
            ? false
            : o.status === historialStatusFilter
      const q = historialSearch.trim().toLowerCase()
      const matchesSearch =
        !q ||
        o.name.toLowerCase().includes(q) ||
        o.num.toLowerCase().includes(q) ||
        (o.phone || '').toLowerCase().includes(q) ||
        o.detail.toLowerCase().includes(q)
      const matchesWindow = historialWindowFilter === 'all' || o.time === historialWindowFilter
      // Pedidos sin fecha registrada (creados fuera de esta sesión) se consideran del turno activo
      const matchesDate = !o.createdAt || o.createdAt.slice(0, 10) === historialDate
      return matchesStatus && matchesSearch && matchesWindow && matchesDate
    })
  }, [orders, historialStatusFilter, historialSearch, historialWindowFilter, historialDate])

  const historialByWindow = useMemo(() => {
    const map = new Map<string, typeof historialFilteredOrders>()
    historialFilteredOrders.forEach((o) => {
      const key = o.time || 'Sin horario'
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(o)
    })
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]))
  }, [historialFilteredOrders])

  const historialTotal = useMemo(() => {
    return historialFilteredOrders.reduce((sum, o) => {
      if (o.totalAmount && o.totalAmount > 0) return sum + o.totalAmount
      const parsed = parseInt((o.total || '0').replace(/[^0-9]/g, ''), 10)
      return sum + (isNaN(parsed) ? 0 : parsed)
    }, 0)
  }, [historialFilteredOrders])

  const HISTORIAL_VISIBLE_LIMIT = 8
  const historialVisibleByWindow = useMemo(() => {
    if (showAllHistorial) return historialByWindow
    let remaining = HISTORIAL_VISIBLE_LIMIT
    const result: typeof historialByWindow = []
    for (const [time, list] of historialByWindow) {
      if (remaining <= 0) break
      const slice = list.slice(0, remaining)
      result.push([time, slice])
      remaining -= slice.length
    }
    return result
  }, [historialByWindow, showAllHistorial])

  const historialSelectedOrder: BoardOrder | null = useMemo(
    () => orders.find((o) => o.id === historialSelectedId) ?? null,
    [orders, historialSelectedId],
  )

  const exportHistorialCsv = () => {
    const header = ['Orden', 'Cliente', 'Telefono', 'Ventana', 'Detalle', 'Estado', 'Total']
    const rows = historialFilteredOrders.map((o) => [
      o.num,
      o.name,
      o.phone || '',
      o.time,
      o.detail,
      historialRowStatusMeta[o.status]?.label ?? o.status,
      o.total,
    ])
    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `historial-pedidos-${historialDate}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 sm:space-y-5 pb-6">
      {/* 1. Header del Dashboard */}
      <div className="flex flex-col gap-3 rounded-brand border border-line bg-paper p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[22px] sm:text-[23px] font-extrabold text-ink leading-tight">
              Dashboard del turno
            </h1>
          </div>
          <p className="mt-0.5 text-[12px] font-medium text-ink-m">
            Última actualización: <span className="font-semibold text-ink-s">{currentTime || 'En vivo'}</span>
          </p>
        </div>

        {/* Badge de Turno en Curso con animación de pulso verde suave */}
        <div className="inline-flex items-center gap-2.5 rounded-full border border-ok-b/80 bg-ok-bg/90 px-3.5 py-1.5 shadow-2xs">
          <span className="relative flex h-2.5 w-2.5 items-center justify-center">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2a7a4b] opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2a7a4b]" />
          </span>
          <span className="text-[11px] sm:text-[12px] font-bold text-[#2a7a4b] tracking-tight">
            En curso · {shiftRange}
          </span>
        </div>
      </div>

      {/* 3. Contenedor único de información con tabs horizontales */}
      <div className="rounded-brand border border-line bg-white shadow-2xs">
        <div className="flex items-center overflow-x-auto border-b border-line px-1">
          {statTabs.map((tab) => {
            const isActive = activeStatTab === tab.id
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveStatTab(tab.id)}
                className={cn(
                  'flex shrink-0 items-center gap-[5px] border-b-2 px-3.5 py-3 text-[14px] transition-colors cursor-pointer -mb-px',
                  isActive
                    ? 'border-[#c0392b] text-[#c0392b] font-semibold'
                    : 'border-transparent text-[#aaa] font-normal hover:text-[#888]',
                )}
              >
                <Icon className="h-[14px] w-[14px]" strokeWidth={2} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        <div className="p-4">
          {/* Tab: Historial — lista de transacciones */}
          {activeStatTab === 'historial' && (
            <div>
              {/* Encabezado de la sección + exportar */}
              <div className="mb-3.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ScrollText className="h-5 w-5 text-ink" />
                  <h2 className="text-[23px] font-bold text-ink leading-tight">Historial de pedidos</h2>
                </div>
                <button
                  type="button"
                  onClick={exportHistorialCsv}
                  className="inline-flex items-center gap-1.5 rounded-brand border border-line bg-white px-3 py-1.5 text-[12px] font-semibold text-ink-s transition-colors hover:bg-cream cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" /> Exportar <ChevronDown className="h-3 w-3" />
                </button>
              </div>

              {/* Fila de filtros: búsqueda + fecha + ventana + estado */}
              <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                <div className="relative sm:col-span-2 lg:col-span-1">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-m" />
                  <input
                    type="text"
                    value={historialSearch}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    suppressHydrationWarning
                    onChange={(e) => setHistorialSearch(e.target.value)}
                    placeholder="Buscar por cliente, pedido, teléfono o producto..."
                    className="w-full rounded-brand border border-line bg-paper pl-8 pr-3 py-1.5 text-[12px] text-ink outline-none transition-colors focus:border-brand"
                  />
                </div>

                <div className="relative">
                  <CalendarDays className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-m" />
                  <input
                    type="date"
                    value={historialDate}
                    onChange={(e) => setHistorialDate(e.target.value)}
                    className="w-full rounded-brand border border-line bg-paper pl-8 pr-2 py-1.5 text-[12px] text-ink outline-none transition-colors focus:border-brand"
                  />
                </div>

                <select
                  value={historialWindowFilter}
                  onChange={(e) => setHistorialWindowFilter(e.target.value)}
                  className="rounded-brand border border-line bg-paper px-2.5 py-1.5 text-[12px] text-ink outline-none transition-colors focus:border-brand"
                >
                  <option value="all">Todas las ventanas</option>
                  {activeWindows.map((w) => {
                    const t = w.time || w.start || ''
                    return (
                      <option key={w.id} value={t}>
                        {t} hs
                      </option>
                    )
                  })}
                </select>

                <select
                  value={historialStatusFilter}
                  onChange={(e) => setHistorialStatusFilter(e.target.value as HistorialFilterId)}
                  className="rounded-brand border border-line bg-paper px-2.5 py-1.5 text-[12px] text-ink outline-none transition-colors focus:border-brand"
                >
                  {historialStatusChips.map((chip) => (
                    <option key={chip.id} value={chip.id}>
                      {chip.id === 'all' ? 'Todos los estados' : chip.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Chips de filtro por estado, con conteo */}
              <div className="mb-3.5 flex flex-wrap items-center gap-1.5">
                {historialStatusChips.map((chip) => {
                  const isActive = historialStatusFilter === chip.id
                  const activeColor = chip.id === 'all' ? '#27ae60' : historialChipColors[chip.id].color
                  const count =
                    chip.id === 'all'
                      ? totalOrdersCount
                      : chip.id === 'cancelado'
                        ? 0
                        : statusCounts[chip.id]
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setHistorialStatusFilter(chip.id)}
                      className={cn(
                        'inline-flex h-9 items-center gap-1.5 rounded-full border bg-white px-3.5 text-[13px] font-medium transition-colors cursor-pointer',
                        !isActive && 'border-[#E5E7EB] text-ink-m hover:text-ink-s',
                      )}
                      style={isActive ? { borderColor: activeColor, color: activeColor, fontWeight: 600 } : undefined}
                    >
                      {chip.label}
                      <span
                        className="rounded-full px-1.5 py-0.2 text-[10px] font-bold"
                        style={{
                          color: historialChipColors[chip.id].color,
                          background: historialChipColors[chip.id].bg,
                        }}
                      >
                        {count}
                      </span>
                    </button>
                  )
                })}
              </div>

              {/* Tira de KPIs del turno */}
              <div className="mb-3.5 grid grid-cols-3 gap-2 lg:grid-cols-6">
                <div className="flex items-center gap-2.5 rounded-brand border border-line bg-white p-2.5">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                    style={{ background: '#e8f5ec', color: '#27ae60' }}
                  >
                    <ShoppingBag className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 text-left">
                    <div className="text-[22px] font-bold leading-none" style={{ color: '#111827' }}>
                      {totalOrdersCount}
                    </div>
                    <div className="text-[12px] font-medium leading-tight" style={{ color: '#6B7280' }}>
                      Pedidos hoy
                    </div>
                    <div className="text-[12px]" style={{ color: '#6B7280' }}>
                      100% del total
                    </div>
                  </div>
                </div>

                {historialKpiOrder.map(({ id, label }) => {
                  const meta = historialRowStatusMeta[id]
                  const Icon = meta.icon
                  const count = statusCounts[id]
                  const pct = totalOrdersCount > 0 ? Math.round((count / totalOrdersCount) * 100) : 0
                  return (
                    <div
                      key={id}
                      className="flex items-center gap-2.5 rounded-brand border border-line bg-white p-2.5"
                    >
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                        style={{ background: meta.bg, color: meta.color }}
                      >
                        <Icon className="h-5 w-5" strokeWidth={2} />
                      </div>
                      <div className="min-w-0 text-left">
                        <div className="text-[22px] font-bold leading-none" style={{ color: '#111827' }}>
                          {count}
                        </div>
                        <div className="text-[12px] font-medium leading-tight" style={{ color: '#6B7280' }}>
                          {label}
                        </div>
                        <div className="text-[12px]" style={{ color: '#6B7280' }}>
                          {pct}% del total
                        </div>
                      </div>
                    </div>
                  )
                })}

                <div className="flex items-center gap-2.5 rounded-brand border border-line bg-white p-2.5">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                    style={{ background: '#f3e8ff', color: '#8b5cf6' }}
                  >
                    <Coins className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 text-left">
                    <div className="text-[21px] font-bold leading-none" style={{ color: '#111827' }}>
                      {formatPrice(totalRevenue)}
                    </div>
                    <div className="text-[12px] font-medium leading-tight" style={{ color: '#6B7280' }}>
                      Facturado hoy
                    </div>
                    <div className="text-[12px]" style={{ color: '#6B7280' }}>
                      Total en ventas
                    </div>
                  </div>
                </div>
              </div>

              {/* Lista de filas tipo transacción, agrupadas por horario y colapsables */}
              {historialByWindow.length === 0 ? (
                <div className="py-8 text-center text-[12px] text-ink-m">
                  No hay pedidos que coincidan con la búsqueda.
                </div>
              ) : (
                <div className="rounded-brand border-[0.5px] border-line overflow-hidden">
                  {historialVisibleByWindow.map(([time, list]) => {
                    const isCollapsed = collapsedWindowGroups[time]
                    const groupTotal = list.reduce((sum, o) => {
                      if (o.totalAmount && o.totalAmount > 0) return sum + o.totalAmount
                      const parsed = parseInt((o.total || '0').replace(/[^0-9]/g, ''), 10)
                      return sum + (isNaN(parsed) ? 0 : parsed)
                    }, 0)

                    return (
                      <div key={time}>
                        <button
                          type="button"
                          onClick={() => toggleWindowGroup(time)}
                          className="flex w-full items-center justify-between gap-2 border-b-[0.5px] border-line px-3.5 py-1.5 cursor-pointer"
                          style={{ background: 'var(--cream)' }}
                        >
                          <span className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide text-ink-s">
                            <Clock className="h-3 w-3" />
                            {time} hs · {list.length} {list.length === 1 ? 'pedido' : 'pedidos'}
                          </span>
                          <span className="flex items-center gap-2">
                            <span className="text-[12px] font-bold text-ink">{formatPrice(groupTotal)}</span>
                            <ChevronDown
                              className={cn(
                                'h-3.5 w-3.5 text-ink-m transition-transform',
                                !isCollapsed && 'rotate-180',
                              )}
                            />
                          </span>
                        </button>

                        {!isCollapsed &&
                          list.map((o) => {
                            const meta = historialRowStatusMeta[o.status]
                            const Icon = meta?.icon ?? CheckCircle2
                            return (
                              <div
                                key={o.id}
                                onClick={() => setHistorialSelectedId(o.id)}
                                role="button"
                                tabIndex={0}
                                className="group relative flex cursor-pointer items-center gap-3 border-b-[0.5px] border-line py-2.5 pl-4 pr-2.5 transition-colors last:border-b-0 hover:bg-cream/40"
                              >
                                {/* Franja de color según estado */}
                                <span
                                  className="absolute inset-y-0 left-0 w-[3px]"
                                  style={{ background: meta?.color ?? 'var(--text-s)' }}
                                />

                                {/* Icono de estado */}
                                <div
                                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full"
                                  style={{ background: meta?.bg, color: meta?.color }}
                                >
                                  <Icon className="h-3.5 w-3.5" strokeWidth={2} />
                                </div>

                                {/* Izquierda: número, nombre e ítems */}
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-baseline gap-1.5">
                                    <span className="shrink-0 text-[12px]" style={{ color: '#6B7280' }}>
                                      {o.num}
                                    </span>
                                    <span
                                      className="truncate text-[14px] font-semibold"
                                      style={{ color: '#111827' }}
                                    >
                                      {o.name}
                                    </span>
                                  </div>
                                  {o.detail && (
                                    <div className="truncate text-[12px]" style={{ color: '#6B7280' }}>
                                      {o.detail}
                                    </div>
                                  )}
                                </div>

                                {/* Centro: precio */}
                                <div className="shrink-0 text-[14px] font-bold text-ink">{o.total}</div>

                                {/* Derecha: estado (chip) + hora */}
                                <div className="shrink-0 text-right">
                                  <span
                                    className="inline-block rounded-full px-2.5 py-0.5 text-[12px] font-semibold"
                                    style={{
                                      color: meta?.color ?? 'var(--text-s)',
                                      background: meta?.bg ?? 'var(--cream)',
                                    }}
                                  >
                                    {meta?.label ?? o.status}
                                  </span>
                                  <div className="mt-0.5 text-[12px] text-ink-m">{o.time}</div>
                                </div>

                                {/* Menú de acciones rápidas */}
                                <button
                                  type="button"
                                  aria-label={`Ver pedido ${o.num}`}
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    setHistorialSelectedId(o.id)
                                  }}
                                  className="shrink-0 rounded p-1 text-ink-m opacity-0 transition-opacity hover:bg-cream-dd hover:text-ink group-hover:opacity-100 cursor-pointer"
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </button>
                              </div>
                            )
                          })}
                      </div>
                    )
                  })}
                </div>
              )}

              {/* Footer fijo con total */}
              <div
                className="mt-3.5 flex items-center justify-between rounded-brand border border-line px-3 py-2 text-[12px]"
                style={{ background: 'var(--cream)' }}
              >
                <span className="text-ink-m">
                  {historialFilteredOrders.length} {historialFilterLabels[historialStatusFilter]}
                </span>
                <span className="font-bold text-ink">Total: {formatPrice(historialTotal)}</span>
              </div>

              {!showAllHistorial && historialFilteredOrders.length > HISTORIAL_VISIBLE_LIMIT && (
                <button
                  type="button"
                  onClick={() => setShowAllHistorial(true)}
                  className="mt-2 text-[12px] font-bold text-[#c0392b] hover:underline cursor-pointer"
                >
                  Ver todos los {historialFilterLabels[historialStatusFilter]} →
                </button>
              )}
            </div>
          )}

          {/* Tab: Estados */}
          {activeStatTab === 'estados' && (
            <div>
              <div className="grid grid-cols-2 gap-2.5">
                {/* Pendiente: crema suave */}
                <div className="flex flex-col justify-between rounded-brand border border-[#ddd8c4] bg-[#f4f1e3]/80 p-3.5 transition-all hover:bg-[#f4f1e3]">
                  <div className="flex items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded-brand bg-white text-[#9c8f75] border border-[#ddd8c4] shadow-2xs">
                      <Hourglass className="h-4 w-4" strokeWidth={2} />
                    </div>
                    <span className="text-[20px] sm:text-[22px] font-black text-ink">
                      {statusCounts.pend}
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="text-[12px] font-bold text-ink leading-tight">Pendiente</div>
                    <div className="text-[10px] text-ink-m">En cola de cocina</div>
                  </div>
                </div>

                {/* En preparación: amarillo suave */}
                <div className="flex flex-col justify-between rounded-brand border border-[#fcd34d] bg-[#fef3c7] p-3.5 transition-all hover:bg-[#fef3c7]/90">
                  <div className="flex items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded-brand bg-white text-[#c27d10] border border-[#fcd34d] shadow-2xs">
                      <ChefHat className="h-4 w-4" strokeWidth={2} />
                    </div>
                    <span className="text-[20px] sm:text-[22px] font-black text-[#b45309]">
                      {statusCounts.prep}
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="text-[12px] font-bold text-[#b45309] leading-tight">
                      En preparación
                    </div>
                    <div className="text-[10px] text-[#b45309]/80">Cocinándose</div>
                  </div>
                </div>

                {/* Listo: azul suave */}
                <div className="flex flex-col justify-between rounded-brand border border-[#92bae8] bg-[#eaf2fc] p-3.5 transition-all hover:bg-[#eaf2fc]/90">
                  <div className="flex items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded-brand bg-white text-[#1a55a0] border border-[#92bae8] shadow-2xs">
                      <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
                    </div>
                    <span className="text-[20px] sm:text-[22px] font-black text-[#1a55a0]">
                      {statusCounts.listo}
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="text-[12px] font-bold text-[#1a55a0] leading-tight">Listo</div>
                    <div className="text-[10px] text-[#1a55a0]/80">Listo para retirar</div>
                  </div>
                </div>

                {/* Entregado: verde suave */}
                <div className="flex flex-col justify-between rounded-brand border border-[#a3d4b0] bg-[#e8f5ec] p-3.5 transition-all hover:bg-[#e8f5ec]/90">
                  <div className="flex items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded-brand bg-white text-[#2a7a4b] border border-[#a3d4b0] shadow-2xs">
                      <PackageCheck className="h-4 w-4" strokeWidth={2} />
                    </div>
                    <span className="text-[20px] sm:text-[22px] font-black text-[#2a7a4b]">
                      {statusCounts.entre}
                    </span>
                  </div>
                  <div className="mt-3">
                    <div className="text-[12px] font-bold text-[#2a7a4b] leading-tight">Entregado</div>
                    <div className="text-[10px] text-[#2a7a4b]/80">Despachado al cliente</div>
                  </div>
                </div>
              </div>

              {/* Quick link button to Board */}
              <button
                onClick={() => setActiveTab('pedidos')}
                className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-brand border border-line bg-cream/60 py-2 text-[11px] font-bold text-ink-s transition-colors hover:bg-cream hover:text-ink cursor-pointer"
              >
                Ver pedidos en Tablero de Comandas <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Tab: Ocupación */}
          {activeStatTab === 'ocupacion' && (
            <div>
              <div className="mb-3.5 flex items-center justify-end gap-1 text-[10px] text-ink-m font-semibold">
                <span className="h-2 w-2 rounded-full bg-[#2a7a4b]" /> Libre
                <span className="h-2 w-2 rounded-full bg-[#c27d10] ml-1.5" /> Moderado
                <span className="h-2 w-2 rounded-full bg-[#c04a10] ml-1.5" /> Por llenarse
                <span className="h-2 w-2 rounded-full bg-[#b91c1c] ml-1.5" /> Llena
              </div>

              {activeWindows.length === 0 ? (
                <div className="py-8 text-center text-[12px] text-ink-m">
                  No hay ventanas horarias activas configuradas para este turno.
                </div>
              ) : (
                <div className="space-y-3">
                  {activeWindows.map((w) => {
                    const windowTime = w.time || w.start || '20:00'
                    const windowOrders = orders.filter((o) => o.time === windowTime)
                    const windowBurgers = windowOrders.reduce(
                      (sum, o) => sum + (o.burgerCount ?? 1),
                      0,
                    )
                    const capacity = w.capacity || 20
                    const state = getShiftTrafficLight(windowBurgers, capacity)

                    return (
                      <div
                        key={w.id}
                        className="group rounded-brand border border-line/80 bg-cream/30 p-2.5 transition-all hover:bg-cream/60 hover:border-line"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-bold text-ink">{windowTime} hs</span>
                            <span
                              className={cn(
                                'rounded-full border px-2 py-0.2 text-[10px] font-bold',
                                state.badgeBg,
                              )}
                            >
                              {state.label}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-bold text-ink">
                              {windowBurgers} / {capacity}
                            </span>
                            <span className="text-[10px] font-semibold text-ink-m">
                              ({state.fillPercent}%)
                            </span>
                          </div>
                        </div>

                        {/* Progress Bar with exact traffic light color */}
                        <div className="h-2 w-full rounded-full bg-cream-d overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-300"
                            style={{
                              width: `${state.fillPercent}%`,
                              backgroundColor: state.barColor,
                            }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tab: Tops */}
          {activeStatTab === 'tops' && (
            <div>
              <div className="mb-3.5 flex items-center justify-end">
                <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-0.5 text-[10px] font-bold text-ink-s border border-line">
                  <Trophy className="h-3 w-3 text-[#c27d10]" /> Top del turno
                </span>
              </div>

              <div className="space-y-2.5">
                {burgerRankings.map((burger) => {
                  const isTop1 = burger.rank === 1 && burger.count > 0

                  return (
                    <div
                      key={burger.id}
                      className="flex flex-col gap-1.5 rounded-brand border border-line/60 bg-paper p-2.5 transition-all hover:bg-cream/40"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {/* Position badge */}
                          <div
                            className={cn(
                              'flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-black shrink-0 shadow-2xs',
                              isTop1
                                ? 'bg-[#d41c24] text-white'
                                : burger.rank === 2
                                  ? 'bg-ink text-white'
                                  : burger.rank === 3
                                    ? 'bg-cream-dd text-ink font-bold border border-line'
                                    : 'bg-cream text-ink-m font-bold border border-line',
                            )}
                          >
                            {burger.rank}
                          </div>
                          <span className="text-[12px] sm:text-[13px] font-bold text-ink truncate">
                            {burger.name}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[13px] font-black text-ink">
                            {burger.count}
                          </span>
                          <span className="text-[10px] font-medium text-ink-m">
                            {burger.count === 1 ? 'unidad' : 'unidades'}
                          </span>
                        </div>
                      </div>

                      {/* Proportional horizontal bar with decreasing opacity / brand gradient */}
                      <div className="h-1.5 w-full rounded-full bg-cream-d overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${burger.count > 0 ? burger.percentage : 0}%`,
                            background:
                              isTop1
                                ? '#d41c24'
                                : burger.rank === 2
                                  ? '#e04f56'
                                  : burger.rank === 3
                                    ? '#f07d83'
                                    : '#f5a6aa',
                          }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Panel de detalle del pedido seleccionado desde el Historial */}
      {activeStatTab === 'historial' && (
        <HistorialOrderPanel
          order={historialSelectedOrder}
          onClose={() => setHistorialSelectedId(null)}
        />
      )}
    </div>
  )
}
