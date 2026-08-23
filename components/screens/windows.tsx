'use client'

import { useState, useEffect, useMemo } from 'react'
import { Pencil, Trash2, Plus, Clock, X, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { type WindowConfig } from '@/lib/data'
import { useApp } from '@/lib/store'

const fieldLabel = 'mb-1 block text-[10px] font-bold uppercase tracking-[0.06em] text-ink-m'
const input =
  'w-full rounded-brand border border-line bg-paper px-2.5 py-2 text-[13px] text-ink outline-none transition-colors focus:border-brand'
const btnPrimary =
  'inline-flex items-center gap-1.5 rounded-brand border border-brand bg-brand px-3.5 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-brand-dark cursor-pointer shadow-2xs'
const btnGhost =
  'inline-flex items-center gap-1.5 rounded-brand border border-line-s bg-paper px-3.5 py-2 text-[12px] font-semibold text-ink-s transition-colors hover:bg-cream hover:text-ink cursor-pointer'
const iconBtn =
  'flex h-7 w-7 items-center justify-center rounded-md border border-line bg-transparent text-ink-m transition-colors hover:border-line-s hover:bg-cream hover:text-ink cursor-pointer'

function getTrafficLightState(burgersCount: number, capacity: number) {
  const cap = capacity || 20
  const ratio = burgersCount / cap
  const avail = Math.max(0, cap - burgersCount)
  const fillPercent = Math.min(100, Math.round(ratio * 100))

  if (avail <= 0 || ratio >= 1) {
    return {
      status: 'llena' as const,
      label: 'Lleno',
      stripBg: 'bg-danger',
      barColor: '#dc2626',
      badgeBg: 'bg-danger-bg text-danger border-danger-b',
      isFull: true,
      fillPercent: 100,
    }
  }
  if (ratio >= 0.75) {
    return {
      status: 'casi-llena' as const,
      label: 'Casi lleno',
      stripBg: 'bg-orange-500',
      barColor: '#f97316',
      badgeBg: 'bg-orange-500/10 text-orange-600 border-orange-500/30',
      isFull: false,
      fillPercent,
    }
  }
  if (ratio >= 0.4) {
    return {
      status: 'moderado' as const,
      label: 'Moderado',
      stripBg: 'bg-warn',
      barColor: '#ca8a04',
      badgeBg: 'bg-warn-bg text-warn border-warn-b',
      isFull: false,
      fillPercent,
    }
  }
  return {
    status: 'disponible' as const,
    label: 'Disponible',
    stripBg: 'bg-ok',
    barColor: '#16a34a',
    badgeBg: 'bg-ok-bg text-ok border-ok-b',
    isFull: false,
    fillPercent,
  }
}

export function WindowsScreen() {
  const { windows, addWindow, updateWindow, toggleWindowActive, deleteWindow, orders } = useApp()

  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [editing, setEditing] = useState<WindowConfig | null>(null)
  const [time, setTime] = useState('')
  const [capacity, setCapacity] = useState(20)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isDrawerOpen) {
        closeDrawer()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isDrawerOpen])

  const openCreateWindow = () => {
    resetForm()
    setIsDrawerOpen(true)
  }

  const startEdit = (w: WindowConfig) => {
    setEditing(w)
    setTime(w.time || w.start || '')
    setCapacity(w.capacity)
    setError(null)
    setIsDrawerOpen(true)
  }

  const resetForm = () => {
    setEditing(null)
    setTime('')
    setCapacity(20)
    setError(null)
  }

  const closeDrawer = () => {
    resetForm()
    setIsDrawerOpen(false)
  }

  const save = () => {
    if (!time) {
      setError('Por favor indica el horario de retiro.')
      return
    }
    if (capacity <= 0) {
      setError('La capacidad debe ser mayor a 0.')
      return
    }

    if (editing) {
      updateWindow(editing.id, { time, capacity })
    } else {
      addWindow({ time, capacity })
    }
    closeDrawer()
  }

  const remove = (id: string, windowTime: string) => {
    const ordersInWindow = orders.filter((o) => o.time === windowTime)
    if (ordersInWindow.length > 0) {
      if (
        !window.confirm(
          `Este Horario tiene ${ordersInWindow.length} pedidos asociados. ¿Deseas eliminarlo igualmente?`,
        )
      ) {
        return
      }
    } else {
      if (!window.confirm(`¿Eliminar el Horario ${windowTime}?`)) {
        return
      }
    }
    deleteWindow(id)
    if (editing?.id === id) closeDrawer()
  }

  const activeWindows = useMemo(() => {
    return windows
      .filter((w) => w.active !== false)
      .sort((a, b) => (a.time || a.start || '').localeCompare(b.time || b.start || ''))
  }, [windows])

  const firstDispatch = activeWindows[0]?.time || activeWindows[0]?.start || null
  const lastDispatch =
    activeWindows[activeWindows.length - 1]?.time ||
    activeWindows[activeWindows.length - 1]?.start ||
    null
  const totalCapacity = activeWindows.reduce((sum, w) => sum + (w.capacity || 0), 0)

  return (
    <div className="flex h-full gap-0 lg:gap-4 overflow-hidden">
      {/* Main Content */}
      <div className="min-w-0 flex-1 overflow-y-auto pr-1">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[16px] font-bold text-ink">Configuración de Horarios</h2>
            <p className="text-[11px] text-ink-m">
              Define los horarios de despacho y el límite máximo de hamburguesas por turno.
            </p>
          </div>

          <button
            className={cn(btnPrimary, isDrawerOpen && !editing && 'ring-2 ring-brand/40')}
            onClick={openCreateWindow}
          >
            <Plus className="h-4 w-4" strokeWidth={2.5} /> Nuevo horario
          </button>
        </div>

        {/* Banner de Métricas y Rango Horario en Cards Horizontales */}
        {activeWindows.length > 0 ? (
          <div className="mb-4 grid grid-cols-3 gap-2 sm:gap-3">
            {/* Card 1: Rango de Despacho */}
            <div className="flex flex-col justify-between rounded-brand border border-line bg-cream/50 p-2.5 sm:p-3 shadow-2xs">
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5">
                <div className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-md bg-brand/10 text-brand border border-brand/20 shrink-0">
                  <Clock className="h-3.5 w-3.5" />
                </div>
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-ink-m truncate">
                  Rango de despacho
                </span>
              </div>
              <div>
                <div className="text-[13px] sm:text-[15px] font-black text-ink leading-tight truncate">
                  <span className="text-brand">{firstDispatch}</span> – <span className="text-brand">{lastDispatch}</span> <span className="text-[11px] font-bold">hs</span>
                </div>
                <p className="text-[9px] sm:text-[10px] text-ink-m truncate mt-0.5">
                  {activeWindows.length} {activeWindows.length === 1 ? 'turno activo' : 'turnos activos'}
                </p>
              </div>
            </div>

            {/* Card 2: Capacidad Total */}
            <div className="flex flex-col justify-between rounded-brand border border-line bg-cream/50 p-2.5 sm:p-3 shadow-2xs">
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5">
                <div className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-md bg-info/10 text-info border border-info/20 shrink-0">
                  <Users className="h-3.5 w-3.5" />
                </div>
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-ink-m truncate">
                  Capacidad diaria
                </span>
              </div>
              <div>
                <div className="text-[13px] sm:text-[15px] font-black text-ink leading-tight truncate">
                  {totalCapacity} <span className="text-[11px] font-bold text-ink-s">burgers</span>
                </div>
                <p className="text-[9px] sm:text-[10px] text-ink-m truncate mt-0.5">
                  Límite de producción
                </p>
              </div>
            </div>

            {/* Card 3: Pedidos Hoy */}
            <div className="flex flex-col justify-between rounded-brand border border-line bg-cream/50 p-2.5 sm:p-3 shadow-2xs">
              <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5">
                <div className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-md bg-ok/10 text-ok border border-ok/20 shrink-0">
                  <Clock className="h-3.5 w-3.5" />
                </div>
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-ink-m truncate">
                  Pedidos hoy
                </span>
              </div>
              <div>
                <div className="text-[13px] sm:text-[15px] font-black text-ink leading-tight truncate">
                  {orders.length} <span className="text-[11px] font-bold text-ink-s">{orders.length === 1 ? 'pedido' : 'pedidos'}</span>
                </div>
                <p className="text-[9px] sm:text-[10px] text-ink-m truncate mt-0.5">
                  {orders.reduce((sum, o) => sum + (o.burgerCount ?? 1), 0)} burgers pedidas
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-4 rounded-brand border border-dashed border-warn-b bg-warn-bg/50 p-3 text-[12px] text-warn font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4 shrink-0" />
            <span>No hay horarios activos para hoy. Activa al menos un horario para definir el rango de servicio.</span>
          </div>
        )}

        {/* Horarios Grid */}
        {windows.length === 0 ? (
          <div className="rounded-brand border border-dashed border-line p-8 text-center bg-paper">
            <Clock className="mx-auto h-8 w-8 text-ink-m mb-2" />
            <p className="text-[13px] font-bold text-ink">No hay horarios configurados</p>
            <p className="text-[11px] text-ink-m mb-4">
              Crea horarios de despacho para comenzar a recibir pedidos organizados por turnos.
            </p>
            <button className={btnPrimary} onClick={openCreateWindow}>
              <Plus className="h-4 w-4" strokeWidth={2.5} /> Crear primer horario
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {windows.map((w) => {
              const windowTime = w.time || w.start || ''
              const isActive = w.active !== false
              const windowOrders = orders.filter((o) => o.time === windowTime)
              const burgersCount = windowOrders.reduce(
                (sum, o) => sum + (o.burgerCount ?? 1),
                0,
              )
              const isSelectedWindow = editing?.id === w.id && isDrawerOpen
              const hasOrders = windowOrders.length > 0
              const state = getTrafficLightState(burgersCount, w.capacity)

              return (
                <div
                  key={w.id}
                  className={cn(
                    'group relative flex flex-col justify-between overflow-hidden rounded-brand border bg-paper p-3.5 pl-4 transition-all shadow-xs hover:border-line-s',
                    isSelectedWindow
                      ? 'border-brand ring-2 ring-brand/30 shadow-sm bg-brand-light/10'
                      : 'border-line',
                    !isActive && 'opacity-65 border-dashed bg-paper/60',
                  )}
                >
                  {/* Franja vertical izquierda: indicador secundario de estado */}
                  <div
                    className={cn(
                      'absolute inset-y-0 left-0 w-1.5 transition-colors',
                      !isActive ? 'bg-line-s' : state.stripBg,
                    )}
                  />

                  {/* Top: Time & Action Buttons */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
                      <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-brand bg-cream text-brand border border-line shrink-0">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="text-[13px] sm:text-[14px] font-bold text-ink leading-tight shrink-0 mr-0.5">
                          {windowTime} hs
                        </span>
                        <span
                          className={cn(
                            'rounded-full border px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-bold shrink-0',
                            isActive ? state.badgeBg : 'bg-cream text-ink-m border-line',
                          )}
                        >
                          {isActive ? state.label : 'Desactivado'}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-line bg-cream/70 px-1.5 sm:px-2 py-0.5 text-[9px] sm:text-[10px] font-semibold text-ink-m shrink-0">
                          <Users className="h-3 w-3 text-ink-m" />
                          {windowOrders.length} {windowOrders.length === 1 ? 'pedido' : 'pedidos'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 ml-1">
                      <button
                        aria-label={`Editar horario ${windowTime}`}
                        title="Editar horario"
                        className={cn(
                          iconBtn,
                          isSelectedWindow && 'border-brand bg-brand-light text-brand',
                        )}
                        onClick={() => startEdit(w)}
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                      <button
                        aria-label={`Eliminar horario ${windowTime}`}
                        title="Eliminar horario"
                        className={`${iconBtn} hover:border-danger-b hover:bg-danger-bg hover:text-danger`}
                        onClick={() => remove(w.id, windowTime)}
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>

                      <button
                        role="switch"
                        aria-checked={isActive}
                        aria-label={`${isActive ? 'Desactivar' : 'Activar'} horario ${windowTime}`}
                        title={
                          hasOrders && isActive
                            ? `No se puede desactivar: tiene ${windowOrders.length} pedido(s) asignado(s)`
                            : isActive
                              ? 'Horario activo (disponible para pedidos)'
                              : 'Horario inactivo (desactivado)'
                        }
                        onClick={() => toggleWindowActive(w.id)}
                        className={cn(
                          'relative h-[18px] w-[32px] flex-shrink-0 rounded-full transition-colors cursor-pointer ml-0.5',
                          isActive ? 'bg-ok' : 'bg-line-s',
                          hasOrders && isActive && 'opacity-60 cursor-not-allowed',
                        )}
                      >
                        <span
                          className={cn(
                            'absolute top-0.5 h-[14px] w-[14px] rounded-full bg-white transition-all shadow-xs',
                            isActive ? 'right-0.5' : 'right-[16px]',
                          )}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Middle: Progress / Occupation */}
                  <div className="mt-3.5 pt-3 border-t border-line/60">
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <span className="text-ink-s font-medium">Ocupación actual</span>
                      <span className="font-bold text-ink">
                        {burgersCount} / {w.capacity} <span className="text-[10px] text-ink-m font-normal">burgers</span>
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="h-1.5 w-full rounded-full bg-cream-d overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${isActive ? state.fillPercent : 0}%`,
                          backgroundColor: isActive ? state.barColor : 'var(--border-s)',
                        }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Backdrop with blur for background */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[3px] transition-opacity animate-in fade-in duration-200"
          onClick={closeDrawer}
          aria-label="Cerrar panel de horario"
        />
      )}

      {/* Right Side Panel */}
      <div
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-[380px] sm:max-w-[420px] flex-col border-l border-line bg-paper shadow-2xl transition-transform duration-200 ease-out',
          isDrawerOpen ? 'translate-x-0' : 'translate-x-full pointer-events-none',
        )}
      >
        {isDrawerOpen && (
          <div className="flex h-full flex-col min-w-[320px]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line bg-cream px-4 py-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 items-center justify-center rounded-brand bg-brand/10 text-brand shrink-0">
                  <Clock className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[14px] font-bold text-ink truncate">
                    {editing ? 'Editar Horario' : 'Configurar Nuevo Horario'}
                  </h3>
                  <p className="text-[10px] text-ink-m truncate">
                    {editing
                      ? 'Modifica la hora de despacho y la capacidad'
                      : 'Define un nuevo turno de despacho y cocina'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Cerrar"
                className="rounded-md p-1.5 text-ink-m hover:bg-cream-dd hover:text-ink cursor-pointer transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {error && (
                <div className="rounded-brand border border-danger-b bg-danger-bg p-2.5 text-[11px] font-semibold text-danger">
                  {error}
                </div>
              )}

              <div>
                <label className={fieldLabel} htmlFor="window-time">
                  Horario de retiro / despacho *
                </label>
                <input
                  id="window-time"
                  type="time"
                  className={input}
                  value={time}
                  suppressHydrationWarning
                  onChange={(e) => {
                    setTime(e.target.value)
                    if (error) setError(null)
                  }}
                />
                <p className="mt-1 text-[10px] text-ink-m">
                  Hora exacta en que el pedido debe estar listo para retiro por el cliente.
                </p>
              </div>

              <div>
                <label className={fieldLabel} htmlFor="cap">
                  Capacidad máxima (hamburguesas por turno) *
                </label>
                <input
                  id="cap"
                  type="number"
                  min={1}
                  max={100}
                  className={input}
                  value={capacity}
                  suppressHydrationWarning
                  onChange={(e) => setCapacity(Number(e.target.value))}
                />
                <p className="mt-1 text-[10px] text-ink-m">
                  Límite máximo de hamburguesas que la cocina puede producir para este horario.
                </p>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 border-t border-line bg-cream px-4 py-3 shrink-0">
              <button type="button" className={btnGhost} onClick={closeDrawer}>
                Cancelar
              </button>
              <button type="button" className={btnPrimary} onClick={save}>
                {editing ? 'Guardar Cambios' : 'Crear Horario'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
