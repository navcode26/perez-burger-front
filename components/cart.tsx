'use client'

import { X, Timer, Check } from 'lucide-react'
import { type CartItem, formatPrice } from '@/lib/data'

type Props = {
  items: CartItem[]
  total: number
  count: number
  burgerCount?: number
  selectedTime: string | null
  note: string
  onNote: (v: string) => void
  onRemove: (id: string) => void
  onQtyChange?: (id: string, delta: number) => void
  onConfirm: () => void
  onCancel: () => void
  confirmText?: string
  cancelText?: string
}

export function Cart({
  items,
  total,
  count,
  burgerCount,
  selectedTime,
  note,
  onNote,
  onRemove,
  onQtyChange,
  onConfirm,
  onCancel,
  confirmText = 'Confirmar pedido',
  cancelText = 'Cancelar',
}: Props) {
  return (
    <div className="sticky top-0 flex flex-col rounded-[10px] border border-line bg-white shadow-xs">
      <div className="flex items-center justify-between rounded-t-[9px] border-b border-[#a81219] bg-[#D41C24] px-3.5 py-3">
        <span className="text-[13px] font-bold text-white uppercase tracking-wider">Resumen del pedido</span>
        <span className="text-[11px] font-semibold text-white/80">{count} {count === 1 ? 'ítem' : 'ítems'}</span>
      </div>

      <div className="min-h-[60px] px-3.5 py-2.5">
        {items.length === 0 ? (
          <div className="py-4 text-center text-[12px] text-ink-m">
            Elegí una hamburguesa para empezar.
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-2 border-b border-line/60 py-2 last:border-none"
            >
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12px] font-bold text-ink">
                  {item.name}
                </div>
                {item.comment && (
                  <div className="text-[10px] text-ink-m italic truncate">
                    &quot;{item.comment}&quot;
                  </div>
                )}
                <div className="mt-0.5 text-[11px] font-extrabold text-[#D41C24]">
                  {formatPrice(item.price)} {item.qty > 1 && <span className="text-[10px] font-semibold text-ink-m">× {item.qty} = <span className="text-[#D41C24] font-extrabold">{formatPrice(item.price * item.qty)}</span></span>}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {onQtyChange && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Restar ${item.name}`}
                      onClick={() => onQtyChange(item.id, -1)}
                      className="flex h-[20px] w-[20px] items-center justify-center rounded border border-line-s bg-cream text-ink-s hover:border-[#D41C24] hover:text-[#D41C24] cursor-pointer"
                    >
                      -
                    </button>
                    <span className="min-w-[16px] text-center text-[11px] font-bold text-ink">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`Sumar ${item.name}`}
                      onClick={() => onQtyChange(item.id, 1)}
                      className="flex h-[20px] w-[20px] items-center justify-center rounded border border-line-s bg-cream text-ink-s hover:border-[#D41C24] hover:text-[#D41C24] cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                )}
                <button
                  aria-label={`Eliminar ${item.name}`}
                  onClick={() => onRemove(item.id)}
                  className="rounded p-1 text-ink-m transition-colors hover:bg-danger-bg hover:text-danger cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2.5} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedTime && (
        <div className="mx-3.5 mt-1 mb-1 flex items-center gap-1.5 rounded-brand bg-[#fceaea] border border-[#f5c0c2] px-2.5 py-1.5 text-[11px] font-bold text-[#D41C24]">
          <Timer className="h-3.5 w-3.5 text-[#D41C24]" strokeWidth={2.5} /> Retira a las{' '}
          <strong className="ml-0.5 font-black">{selectedTime}</strong>
        </div>
      )}

      <div className="border-t border-line px-3.5 py-3">
        <textarea
          rows={2}
          value={note}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          suppressHydrationWarning
          onChange={(e) => onNote(e.target.value)}
          placeholder="Comentario especial..."
          className="mb-2.5 w-full resize-none rounded-brand border border-line bg-white px-2.5 py-1.5 text-[12px] text-ink outline-none focus:border-[#D41C24] focus:ring-1 focus:ring-[#D41C24]"
        />
        <div className="mb-2.5 flex justify-between items-center text-[14px]">
          <span className="font-bold text-ink">Total</span>
          <span className="font-extrabold text-[16px] text-[#D41C24]">{formatPrice(total)}</span>
        </div>
        <button
          onClick={onConfirm}
          disabled={items.length === 0}
          className="mb-2 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-brand bg-[#D41C24] px-3.5 py-2.5 text-[12px] font-bold text-white shadow-xs transition-all hover:bg-[#a81219] active:scale-[0.99] disabled:cursor-default disabled:opacity-45"
        >
          <Check className="h-4 w-4" strokeWidth={2.5} /> {confirmText}
        </button>
        <button
          onClick={onCancel}
          className="w-full cursor-pointer rounded-brand border border-danger-b bg-transparent px-3.5 py-1.5 text-[12px] font-semibold text-danger transition-colors hover:bg-danger-bg"
        >
          {cancelText}
        </button>
      </div>
    </div>
  )
}
