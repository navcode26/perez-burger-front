'use client'

import { X, Timer, Check, AlertTriangle, Pencil, ArrowLeft } from 'lucide-react'
import { type CartItem, type WindowConfig, type BoardOrder, formatPrice } from '@/lib/data'
import { PickupTimePicker } from '@/components/pickup-time-picker'

const fieldLabel = 'mb-1 block text-[12px] font-bold uppercase tracking-[0.06em] text-ink-m'
const input =
  'w-full rounded-brand border border-line bg-white px-2.5 py-1.5 text-[13px] text-ink outline-none transition-colors focus:border-[#D41C24] focus:ring-1 focus:ring-[#D41C24]'

type Props = {
  // Edit mode banner & validation
  editingOrderNum?: string | null
  onCancelEdit?: () => void
  validationError: string | null

  // Datos del cliente
  cliente: string
  telefono: string
  onClienteChange: (v: string) => void
  onTelefonoChange: (v: string) => void

  // Horario de retiro
  windows: WindowConfig[]
  orders: BoardOrder[]
  editingOrderId?: string | null
  selectedTime: string | null
  onSelectTime: (time: string) => void
  cartBurgerCount: number
  effectiveAvailableBurgers: number
  isBurgerLimitReached: boolean

  // Items
  items: CartItem[]
  total: number
  count: number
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
  editingOrderNum,
  onCancelEdit,
  validationError,
  cliente,
  telefono,
  onClienteChange,
  onTelefonoChange,
  windows,
  orders,
  editingOrderId,
  selectedTime,
  onSelectTime,
  cartBurgerCount,
  effectiveAvailableBurgers,
  isBurgerLimitReached,
  items,
  total,
  count,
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
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[10px] border border-line bg-white shadow-xs">
      <div className="flex shrink-0 items-center justify-between rounded-t-[9px] border-b border-[#a81219] bg-[#D41C24] px-3.5 py-3">
        <span className="text-[15px] font-bold text-white uppercase tracking-wider">Resumen del pedido</span>
        <span className="text-[11px] font-semibold text-white/80">{count} {count === 1 ? 'ítem' : 'ítems'}</span>
      </div>

      {editingOrderNum && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-line bg-brand-light/60 px-3.5 py-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <Pencil className="h-3.5 w-3.5 flex-shrink-0 text-brand" />
            <span className="truncate text-[11px] font-bold text-brand">Editando Pedido {editingOrderNum}</span>
          </div>
          {onCancelEdit && (
            <button
              onClick={onCancelEdit}
              className="inline-flex flex-shrink-0 items-center gap-1 rounded-brand border border-brand/40 bg-paper px-2 py-0.5 text-[10px] font-bold text-ink hover:bg-cream cursor-pointer"
            >
              <ArrowLeft className="h-3 w-3" /> Cancelar
            </button>
          )}
        </div>
      )}

      {validationError && (
        <div className="flex shrink-0 items-center gap-1.5 border-b border-danger-b bg-danger-bg px-3.5 py-2 text-[11px] font-semibold text-danger">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Datos del cliente */}
      <div className="shrink-0 space-y-2.5 border-b border-line px-3.5 py-3">
        <div>
          <label className={fieldLabel} htmlFor="cart-cliente">
            Nombre y Apellido <span className="text-danger">*</span>
          </label>
          <input
            id="cart-cliente"
            className={input}
            placeholder="Ej. Martín García"
            value={cliente}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            suppressHydrationWarning
            onChange={(e) => onClienteChange(e.target.value)}
          />
        </div>
        <div>
          <label className={fieldLabel} htmlFor="cart-telefono">
            WhatsApp / Tel.
          </label>
          <input
            id="cart-telefono"
            type="tel"
            className={input}
            placeholder="Ej. +54911..."
            value={telefono}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            suppressHydrationWarning
            onChange={(e) => onTelefonoChange(e.target.value)}
          />
        </div>
      </div>

      {/* Horario de retiro */}
      <div className="shrink-0 border-b border-line px-3.5 py-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#D41C24]">
            Horario de retiro
          </span>
          <span className="text-[11px] font-semibold text-ink-m">
            <strong className="text-[#D41C24]">{cartBurgerCount}</strong>/{effectiveAvailableBurgers} disp.
          </span>
        </div>

        <PickupTimePicker
          windows={windows}
          orders={orders}
          editingOrderId={editingOrderId}
          selectedTime={selectedTime}
          onSelectTime={onSelectTime}
        />

        {isBurgerLimitReached && (
          <div className="mt-2 flex items-center gap-1.5 rounded bg-warn-bg px-2 py-1 text-[12px] font-bold text-warn border border-warn-b">
            <AlertTriangle className="h-3 w-3 shrink-0" />
            <span>Cupo máximo alcanzado.</span>
          </div>
        )}
      </div>

      {/* Items del pedido */}
      <div className="min-h-0 flex-1 overflow-y-auto px-3.5 py-2.5">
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
                <div className="truncate text-[14px] font-semibold text-ink">
                  {item.name}
                </div>
                {item.comment && (
                  <div className="text-[12px] text-ink-m italic truncate">
                    &quot;{item.comment}&quot;
                  </div>
                )}
                <div className="mt-0.5 text-[12px] font-extrabold text-[#D41C24]">
                  {formatPrice(item.price)} {item.qty > 1 && <span className="text-[12px] font-semibold text-ink-m">× {item.qty} = <span className="text-[#D41C24] font-extrabold">{formatPrice(item.price * item.qty)}</span></span>}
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
        <div className="mx-3.5 mt-1 mb-1 flex shrink-0 items-center gap-1.5 rounded-brand bg-[#fceaea] border border-[#f5c0c2] px-2.5 py-1.5 text-[11px] font-bold text-[#D41C24]">
          <Timer className="h-3.5 w-3.5 text-[#D41C24]" strokeWidth={2.5} /> Retira a las{' '}
          <strong className="ml-0.5 font-black">{selectedTime}</strong>
        </div>
      )}

      {/* Footer fijo: comentario, total y confirmar */}
      <div className="shrink-0 border-t border-line px-3.5 py-3">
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
