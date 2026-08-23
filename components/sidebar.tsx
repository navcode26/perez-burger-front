'use client'

import { LayoutDashboard, Plus, LayoutGrid, Clock, ListOrdered } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useApp, type Tab } from '@/lib/store'

const items: { id: Tab; label: string; icon: typeof Plus }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'pedido', label: 'Nuevo pedido', icon: Plus },
  { id: 'tablero', label: 'Tablero', icon: LayoutGrid },
  { id: 'horarios', label: 'Horarios', icon: Clock },
  { id: 'catalogo', label: 'Catálogo', icon: ListOrdered },
]

type Props = {
  active: Tab
  onSelect: (tab: Tab) => void
  open: boolean
  onClose: () => void
}

export function Sidebar({ active, onSelect, open, onClose }: Props) {
  const { orders, windows } = useApp()

  const pendingOrPrepOrdersCount = orders.filter(
    (o) => o.status === 'pend' || o.status === 'prep',
  ).length

  return (
    <>
      {open && (
        <div
          className="absolute inset-0 z-[90] bg-black/35 sm:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}
      <aside
        className={cn(
          'z-[100] flex w-[220px] flex-shrink-0 flex-col bg-[#D41C24] transition-transform duration-200 text-white',
          'max-sm:absolute max-sm:inset-y-0 max-sm:left-0',
          open ? 'max-sm:translate-x-0' : 'max-sm:-translate-x-full',
        )}
      >
        <div className="flex items-center gap-2.5 px-4 pb-3.5 pt-4">
          <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg bg-white overflow-hidden shadow-xs p-1">
            <img
              src="/perezlogo.png"
              alt="Perez's Burger Logo"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <div className="text-sm font-bold leading-tight text-white">Perez&apos;s Burger</div>
            <div className="text-[10px] uppercase tracking-[0.06em] text-white/75">Sistema de Comandas</div>
          </div>
        </div>

        <nav className="flex-1 p-2 space-y-0.5">
          {items.map(({ id, label, icon: Icon }) => {
            const isActive = active === id
            return (
              <button
                key={id}
                onClick={() => onSelect(id)}
                className={cn(
                  'flex w-full items-center justify-between rounded-brand px-3 py-2.5 text-left text-[13px] font-medium transition-all duration-150 cursor-pointer',
                  isActive
                    ? 'bg-[#a81219] text-white font-bold shadow-xs'
                    : 'text-white/85 hover:bg-white/10 hover:text-white',
                )}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 flex-shrink-0 text-white" strokeWidth={2} />
                  <span>{label}</span>
                </div>

                {id === 'tablero' && pendingOrPrepOrdersCount > 0 && (
                  <span
                    className={cn(
                      'text-[10px] px-1.5 py-0.5 rounded-full font-semibold',
                      isActive ? 'bg-white/20 text-white' : 'bg-black/20 text-white/90',
                    )}
                  >
                    {pendingOrPrepOrdersCount}
                  </span>
                )}

                {id === 'horarios' && (
                  <span
                    className={cn(
                      'text-[10px] px-1.5 py-0.5 rounded-full font-semibold',
                      isActive ? 'bg-white/20 text-white' : 'bg-black/20 text-white/90',
                    )}
                  >
                    {windows.length}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="px-4 pb-3.5 pt-3 text-[11px] text-white/80">
          <div className="mb-0.5 font-semibold text-white">Turno Activo</div>
          <div className="text-[10px] text-white/70">Modo Producción · Local</div>
        </div>
      </aside>
    </>
  )
}
export type { Tab }
