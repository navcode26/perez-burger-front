'use client'

import React, { useState, useEffect, useMemo } from 'react'
import {
  ShoppingBag,
  Flame,
  Coins,
  Receipt,
  TrendingUp,
  Hourglass,
  ChefHat,
  CheckCircle2,
  PackageCheck,
  ArrowRight,
  Trophy,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useApp } from '@/lib/store'
import { formatPrice } from '@/lib/data'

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

  // Total capacity of active windows
  const totalCapacity = useMemo(() => {
    return activeWindows.reduce((sum, w) => sum + (w.capacity || 20), 0)
  }, [activeWindows])

  // Total burgers in shift (all confirmed orders)
  const totalBurgersShift = useMemo(() => {
    return orders.reduce((sum, o) => sum + (o.burgerCount ?? 1), 0)
  }, [orders])

  // Hamburguesas al fuego (orders currently in preparation or pending)
  const activeBurgersInKitchen = useMemo(() => {
    return orders
      .filter((o) => o.status === 'pend' || o.status === 'prep')
      .reduce((sum, o) => sum + (o.burgerCount ?? 1), 0)
  }, [orders])

  const remainingCapacity = Math.max(0, totalCapacity - totalBurgersShift)

  // Total Revenue & Average Ticket
  const totalRevenue = useMemo(() => {
    return orders.reduce((sum, o) => {
      if (o.totalAmount && o.totalAmount > 0) return sum + o.totalAmount
      const parsed = parseInt((o.total || '0').replace(/[^0-9]/g, ''), 10)
      return sum + (isNaN(parsed) ? 0 : parsed)
    }, 0)
  }, [orders])

  const totalOrdersCount = orders.length
  const averageTicket = totalOrdersCount > 0 ? Math.round(totalRevenue / totalOrdersCount) : 0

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

  return (
    <div className="space-y-4 sm:space-y-5 pb-6">
      {/* 1. Header del Dashboard */}
      <div className="flex flex-col gap-3 rounded-brand border border-line bg-paper p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[17px] sm:text-[19px] font-extrabold text-ink leading-tight">
              Dashboard del turno
            </h1>
          </div>
          <p className="mt-0.5 text-[11px] font-medium text-ink-m">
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

      {/* 2. Fila de KPIs (4 metric cards, 2x2 on mobile, 4 columns on desktop) */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {/* KPI 1: Pedidos confirmados */}
        <div className="flex flex-col justify-between rounded-brand border border-line bg-paper p-3.5 sm:p-4 shadow-2xs transition-all hover:border-line-s">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.05em] text-ink-m truncate">
              Pedidos confirmados
            </span>
            <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-brand bg-cream text-brand border border-line shrink-0">
              <ShoppingBag className="h-4 w-4" strokeWidth={2} />
            </div>
          </div>
          <div>
            <div className="text-[22px] sm:text-[26px] font-black text-ink leading-none mb-2">
              {totalOrdersCount}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold text-[#2a7a4b]">
              <span className="flex items-center gap-0.5 rounded bg-[#e8f5ec] px-1.5 py-0.5 border border-[#a3d4b0]">
                <TrendingUp className="h-3 w-3" strokeWidth={2.5} />
                +12%
              </span>
              <span className="text-ink-m font-normal truncate">vs turno anterior</span>
            </div>
          </div>
        </div>

        {/* KPI 2: Hamburguesas al fuego */}
        <div className="flex flex-col justify-between rounded-brand border border-line bg-paper p-3.5 sm:p-4 shadow-2xs transition-all hover:border-line-s">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.05em] text-ink-m truncate">
              Hamburguesas al fuego
            </span>
            <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-brand bg-[#fff4ed] text-[#c04a10] border border-[#fdba74] shrink-0">
              <Flame className="h-4 w-4" strokeWidth={2} />
            </div>
          </div>
          <div>
            <div className="text-[22px] sm:text-[26px] font-black text-ink leading-none mb-2">
              {activeBurgersInKitchen}{' '}
              <span className="text-[12px] sm:text-[13px] font-bold text-ink-m">burgers</span>
            </div>
            <div className="text-[10px] sm:text-[11px] font-medium text-ink-m truncate">
              <span className="font-bold text-ink-s">{remainingCapacity}</span> cap. restante de {totalCapacity}
            </div>
          </div>
        </div>

        {/* KPI 3: Recaudado hasta ahora */}
        <div className="flex flex-col justify-between rounded-brand border border-line bg-paper p-3.5 sm:p-4 shadow-2xs transition-all hover:border-line-s">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.05em] text-ink-m truncate">
              Recaudado hasta ahora
            </span>
            <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-brand bg-[#e8f5ec] text-[#2a7a4b] border border-[#a3d4b0] shrink-0">
              <Coins className="h-4 w-4" strokeWidth={2} />
            </div>
          </div>
          <div>
            <div className="text-[22px] sm:text-[26px] font-black text-ink leading-none mb-2">
              {formatPrice(totalRevenue)}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold text-[#2a7a4b]">
              <span className="flex items-center gap-0.5 rounded bg-[#e8f5ec] px-1.5 py-0.5 border border-[#a3d4b0]">
                <TrendingUp className="h-3 w-3" strokeWidth={2.5} />
                +18%
              </span>
              <span className="text-ink-m font-normal truncate">vs turno anterior</span>
            </div>
          </div>
        </div>

        {/* KPI 4: Ticket promedio */}
        <div className="flex flex-col justify-between rounded-brand border border-line bg-paper p-3.5 sm:p-4 shadow-2xs transition-all hover:border-line-s">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.05em] text-ink-m truncate">
              Ticket promedio
            </span>
            <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-brand bg-cream text-ink-s border border-line shrink-0">
              <Receipt className="h-4 w-4" strokeWidth={2} />
            </div>
          </div>
          <div>
            <div className="text-[22px] sm:text-[26px] font-black text-ink leading-none mb-2">
              {formatPrice(averageTicket)}
            </div>
            <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold text-[#2a7a4b]">
              <span className="flex items-center gap-0.5 rounded bg-[#e8f5ec] px-1.5 py-0.5 border border-[#a3d4b0]">
                <TrendingUp className="h-3 w-3" strokeWidth={2.5} />
                +5%
              </span>
              <span className="text-ink-m font-normal truncate">vs turno anterior</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Grilla inferior de dos columnas (apilables en mobile) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Columna Izquierda: Panel Estado de pedidos + Hamburguesas más pedidas */}
        <div className="flex flex-col gap-4">
          {/* Panel 1: Estado de pedidos */}
          <div className="flex flex-col rounded-brand border border-line bg-paper p-4 shadow-2xs">
            <div className="flex items-center justify-between border-b border-line pb-3 mb-3.5">
              <div>
                <h2 className="text-[14px] sm:text-[15px] font-bold text-ink leading-tight">
                  Estado de pedidos
                </h2>
                <p className="text-[11px] text-ink-m">Distribución en tiempo real por etapa</p>
              </div>
              <span className="rounded-full bg-cream px-2.5 py-0.5 text-[10px] font-bold text-ink-s border border-line">
                {totalOrdersCount} totales
              </span>
            </div>

            {/* Grilla 2x2 de estados */}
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
                  <div className="text-[10px] text-[#b45309]/80">Cocinándose en plancha</div>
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
              onClick={() => setActiveTab('tablero')}
              className="mt-3.5 inline-flex w-full items-center justify-center gap-1.5 rounded-brand border border-line bg-cream/60 py-2 text-[11px] font-bold text-ink-s transition-colors hover:bg-cream hover:text-ink cursor-pointer"
            >
              Ver pedidos en Tablero de Comandas <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Panel 2: Hamburguesas más pedidas (Debajo de Estado de pedidos) */}
          <div className="rounded-brand border border-line bg-paper p-4 shadow-2xs">
            <div className="flex items-center justify-between border-b border-line pb-3 mb-3.5">
              <div>
                <h2 className="text-[14px] sm:text-[15px] font-bold text-ink leading-tight">
                  Hamburguesas más pedidas
                </h2>
                <p className="text-[11px] text-ink-m">Ranking de unidades vendidas en el turno activo</p>
              </div>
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
        </div>

        {/* Columna Derecha: Ocupación por ventana */}
        <div className="flex flex-col">
          <div className="h-full rounded-brand border border-line bg-paper p-4 shadow-2xs flex flex-col">
            <div className="flex items-center justify-between border-b border-line pb-3 mb-3.5">
              <div>
                <h2 className="text-[14px] sm:text-[15px] font-bold text-ink leading-tight">
                  Ocupación por ventana
                </h2>
                <p className="text-[11px] text-ink-m">Capacidad y demanda por horario de despacho</p>
              </div>
              <div className="flex items-center gap-1 text-[10px] text-ink-m font-semibold">
                <span className="h-2 w-2 rounded-full bg-[#2a7a4b]" /> Libre
                <span className="h-2 w-2 rounded-full bg-[#c27d10] ml-1.5" /> Moderado
                <span className="h-2 w-2 rounded-full bg-[#c04a10] ml-1.5" /> Por llenarse
                <span className="h-2 w-2 rounded-full bg-[#b91c1c] ml-1.5" /> Llena
              </div>
            </div>

            {activeWindows.length === 0 ? (
              <div className="py-6 text-center text-[12px] text-ink-m flex-1 flex items-center justify-center">
                No hay ventanas horarias activas configuradas para este turno.
              </div>
            ) : (
              <div className="space-y-3 flex-1">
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
                            {windowBurgers} / {capacity}{' '}
                            <span className="text-[10px] text-ink-m font-normal">burgers</span>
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
        </div>
      </div>
    </div>
  )
}
