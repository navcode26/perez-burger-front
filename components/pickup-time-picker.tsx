'use client'

import { useEffect, useRef, useState } from 'react'
import { Clock, ChevronDown, Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { type WindowConfig, type BoardOrder } from '@/lib/data'

const LOW_STOCK_THRESHOLD = 3

function computeSlots(windows: WindowConfig[], orders: BoardOrder[], editingOrderId?: string | null) {
  return windows
    .filter((w) => w.active !== false)
    .map((w) => {
      const time = w.time || w.start || ''
      const otherOrders = orders.filter((o) => o.time === time && o.id !== editingOrderId)
      const burgersCount = otherOrders.reduce((s, o) => s + (o.burgerCount ?? 1), 0)
      const avail = Math.max(0, w.capacity - burgersCount)
      const isFull = avail <= 0
      const isLow = !isFull && avail <= LOW_STOCK_THRESHOLD
      return { id: w.id, time, avail, isFull, isLow }
    })
}

type Props = {
  windows: WindowConfig[]
  orders: BoardOrder[]
  editingOrderId?: string | null
  selectedTime: string | null
  onSelectTime: (time: string) => void
}

export function PickupTimePicker({ windows, orders, editingOrderId, selectedTime, onSelectTime }: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const wrapperRef = useRef<HTMLDivElement>(null)

  const rawSlots = computeSlots(windows, orders, editingOrderId)
  // Ensure a slot the currently-edited order holds (even if now inactive/full) stays visible & selectable
  const slots =
    editingOrderId && selectedTime && !rawSlots.some((s) => s.time === selectedTime)
      ? [...rawSlots, { id: `current-${selectedTime}`, time: selectedTime, avail: 0, isFull: false, isLow: false }]
      : rawSlots

  const selectedSlot = slots.find((s) => s.time === selectedTime) ?? null

  useEffect(() => {
    if (!isOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  const handlePick = (time: string) => {
    onSelectTime(time)
    setIsOpen(false)
  }

  return (
    <div>
      {/* Desktop: dropdown selector (>=1024px) */}
      <div ref={wrapperRef} className="relative hidden lg:block">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="flex w-full items-center gap-2 rounded-brand border border-line bg-white px-2.5 py-2 text-left transition-colors hover:border-[#D41C24]/40 cursor-pointer"
        >
          <Clock className="h-4 w-4 flex-shrink-0 text-[#D41C24]" strokeWidth={2} />
          <span className="flex-1 truncate text-[13px] font-bold text-ink">
            {selectedSlot ? `${selectedSlot.time} hs` : 'Seleccionar horario'}
          </span>
          <ChevronDown
            className={cn('h-4 w-4 flex-shrink-0 text-ink-m transition-transform', isOpen && 'rotate-180')}
            strokeWidth={2}
          />
        </button>

        {isOpen && (
          <div className="absolute inset-x-0 top-[calc(100%+4px)] z-20 max-h-64 overflow-y-auto rounded-brand border border-line bg-white shadow-2xl animate-in fade-in zoom-in-95 duration-100">
            {slots.length === 0 ? (
              <div className="p-3 text-center text-[12px] text-ink-m">No hay horarios disponibles.</div>
            ) : (
              slots.map((slot) => {
                const selected = slot.time === selectedTime
                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={slot.isFull && !selected}
                    onClick={() => handlePick(slot.time)}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[12px] transition-colors cursor-pointer',
                      slot.isFull && !selected
                        ? 'cursor-not-allowed text-ink-m opacity-50'
                        : 'hover:bg-cream',
                      selected && 'bg-brand-light/50',
                    )}
                  >
                    <span className="flex items-center gap-1.5 font-bold text-ink">
                      {selected && <Check className="h-3 w-3 flex-shrink-0 text-[#D41C24]" strokeWidth={3} />}
                      {slot.time} hs
                    </span>
                    <span
                      className={cn(
                        'text-[12px] font-bold',
                        slot.isFull ? 'text-danger' : slot.isLow ? 'text-warn' : 'text-ok',
                      )}
                    >
                      {slot.isFull ? 'Agotado' : `${slot.avail} disp.`}
                    </span>
                  </button>
                )
              })
            )}
          </div>
        )}
      </div>

      {/* Tablet & mobile: horizontal scroll-snap chips (<1024px) */}
      <div className="relative lg:hidden">
        <div
          className="flex gap-2 overflow-x-auto pb-1"
          style={{ scrollSnapType: 'x mandatory' }}
        >
          {slots.map((slot) => {
            const selected = slot.time === selectedTime
            return (
              <button
                key={slot.id}
                type="button"
                disabled={slot.isFull && !selected}
                onClick={() => handlePick(slot.time)}
                style={{ scrollSnapAlign: 'start' }}
                className={cn(
                  'flex shrink-0 flex-col items-center justify-center gap-0.5 rounded-brand border-2 px-3 py-1.5 text-center transition-all select-none',
                  slot.isFull && !selected
                    ? 'cursor-not-allowed border-line bg-cream-d/30 text-ink-m'
                    : selected
                      ? 'cursor-pointer border-ok bg-ok-bg shadow-xs'
                      : slot.isLow
                        ? 'cursor-pointer border-warn-b bg-warn-bg hover:border-warn'
                        : 'cursor-pointer border-line bg-cream hover:border-[#D41C24]/40 hover:bg-white',
                )}
              >
                <span className="text-[12px] font-bold leading-none text-ink">{slot.time}</span>
                <span
                  className={cn(
                    'text-[11px] font-semibold leading-none',
                    slot.isFull ? 'text-danger' : slot.isLow ? 'text-warn' : 'text-ink-s',
                  )}
                >
                  {slot.isFull ? 'Agotado' : `${slot.avail} disp.`}
                </span>
              </button>
            )
          })}
        </div>
        {/* Fade sutil a la derecha indicando más opciones */}
        <div className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-white to-transparent" />
      </div>
    </div>
  )
}
