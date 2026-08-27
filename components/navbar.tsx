'use client'

import { useState } from 'react'
import { LayoutDashboard, Plus, LayoutGrid, Clock, ListOrdered, Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useApp, type Tab } from '@/lib/store'

const items: { id: Tab; label: string; icon: typeof Plus }[] = [
  { id: 'estadisticas', label: 'Estadisticas', icon: LayoutDashboard },
  { id: 'pedido', label: 'Nuevo pedido', icon: Plus },
  { id: 'pedidos', label: 'Pedidos', icon: LayoutGrid },
  { id: 'horarios', label: 'Horarios', icon: Clock },
  { id: 'carta', label: 'Carta', icon: ListOrdered },
]

type Props = {
  active: Tab
  onSelect: (tab: Tab) => void
}

export function Navbar({ active, onSelect }: Props) {
  const { orders, windows } = useApp()
  const [mobileOpen, setMobileOpen] = useState(false)

  const pendingOrPrepOrdersCount = orders.filter(
    (o) => o.status === 'pend' || o.status === 'prep',
  ).length

  const select = (id: Tab) => {
    onSelect(id)
    setMobileOpen(false)
  }

  const badgeFor = (id: Tab) => {
    if (id === 'pedidos' && pendingOrPrepOrdersCount > 0) return pendingOrPrepOrdersCount
    if (id === 'horarios') return windows.length
    return null
  }

  return (
    <header className="relative z-[100] flex-shrink-0 border-b border-brand-dark bg-brand">
      <div className="flex h-20 items-center px-4">
        {/* Hamburger — mobile only */}
        <button
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? 'Cerrar menú' : 'Abrir menú'}
          className="mr-2 flex sm:hidden h-8 w-8 flex-shrink-0 items-center justify-center rounded-brand text-white hover:bg-white/10 cursor-pointer"
        >
          {mobileOpen ? <X className="h-5 w-5" strokeWidth={2} /> : <Menu className="h-5 w-5" strokeWidth={2} />}
        </button>

        {/* Logo + brand */}
        <div className="mr-8 flex flex-shrink-0 items-center gap-2.5">
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white overflow-hidden shadow-xs p-1">
            <img
              src="/perezlogo.png"
              alt="Perez's Burger Logo"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <div className="text-sm font-bold leading-tight text-white">Perez&apos;s Burger</div>
            <div className="text-[10px] leading-tight text-white/75">Comandas</div>
          </div>
        </div>

        {/* Nav items — desktop / tablet */}
        <nav className="hidden flex-1 items-center justify-center gap-1 sm:flex">
          {items.map(({ id, label, icon: Icon }) => {
            const isActive = active === id
            const badge = badgeFor(id)
            return (
              <button
                key={id}
                onClick={() => select(id)}
                className={cn(
                  'flex items-center gap-2 rounded-full px-2 py-2 text-[14px] font-medium transition-colors duration-150 cursor-pointer',
                  isActive
                    ? 'bg-brand-dark text-white font-bold'
                    : 'text-white/85 hover:bg-white/10 hover:text-white',
                )}
              >
                <Icon className="h-5 w-5 flex-shrink-0" strokeWidth={2} />
                <span className="max-[900px]:hidden">{label}</span>
                {badge !== null && (
                  <span
                    className={cn(
                      'text-[10px] px-1.5 py-0.5 rounded-full font-semibold',
                      isActive ? 'bg-white/20 text-white' : 'bg-black/20 text-white/90',
                    )}
                  >
                    {badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Mobile dropdown menu */}
      {mobileOpen && (
        <nav className="absolute inset-x-0 top-full z-[100] flex sm:hidden flex-col border-b border-line bg-paper shadow-md">
          {items.map(({ id, label, icon: Icon }) => {
            const isActive = active === id
            const badge = badgeFor(id)
            return (
              <button
                key={id}
                onClick={() => select(id)}
                className={cn(
                  'flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-[13px] font-medium transition-colors duration-150 cursor-pointer',
                  isActive ? 'bg-brand-light text-brand font-bold' : 'text-ink-s hover:bg-cream hover:text-ink',
                )}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 flex-shrink-0" strokeWidth={2} />
                  <span>{label}</span>
                </div>
                {badge !== null && (
                  <span
                    className={cn(
                      'text-[10px] px-1.5 py-0.5 rounded-full font-semibold',
                      isActive ? 'bg-brand/15 text-brand' : 'bg-cream-dd text-ink-s',
                    )}
                  >
                    {badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      )}
    </header>
  )
}
export type { Tab }
