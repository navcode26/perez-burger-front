'use client'

import { useState, useEffect } from 'react'
import { X, Trash2, Save, ShoppingCart } from 'lucide-react'
import { type BoardOrder, type OrderStatus } from '@/lib/data'
import { useApp } from '@/lib/store'

type Props = {
  order: BoardOrder | null
  onClose: () => void
}

export function OrderEditModal({ order, onClose }: Props) {
  const { updateOrder, deleteOrder, windows, startEditingOrder } = useApp()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [time, setTime] = useState('')
  const [status, setStatus] = useState<OrderStatus>('pend')
  const [note, setNote] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (order) {
      setName(order.name || '')
      setPhone(order.phone || '')
      setTime(order.time || '')
      setStatus(order.status || 'pend')
      setNote(order.note || '')
      setConfirmDelete(false)
    }
  }, [order])

  if (!order) return null

  const handleSave = () => {
    if (!name.trim()) return
    updateOrder(order.id, {
      name: name.trim(),
      phone: phone.trim() || undefined,
      time,
      status,
      note: note.trim() || undefined,
    })
    onClose()
  }

  const handleDelete = () => {
    deleteOrder(order.id)
    onClose()
  }

  const fieldLabel = 'mb-1 block text-[12px] font-bold uppercase tracking-[0.06em] text-ink-m'
  const input =
    'w-full rounded-brand border border-line bg-paper px-2.5 py-2 text-[13px] text-ink outline-none transition-colors focus:border-brand'

  return (
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-black/40 backdrop-blur-[3px] p-4 animate-in fade-in duration-150"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-md rounded-[10px] border border-line bg-paper shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between border-b border-line bg-cream px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-[15px] font-bold text-ink">
              Editar Pedido {order.num}
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded p-1 text-ink-m hover:bg-cream-dd hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={fieldLabel} htmlFor="edit-name">Cliente</label>
              <input
                id="edit-name"
                className={input}
                value={name}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                suppressHydrationWarning
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className={fieldLabel} htmlFor="edit-phone">Teléfono / WhatsApp</label>
              <input
                id="edit-phone"
                className={input}
                placeholder="+54 9 11 ..."
                value={phone}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                suppressHydrationWarning
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={fieldLabel} htmlFor="edit-time">Horario de Retiro</label>
              <select
                id="edit-time"
                className={input}
                value={time}
                suppressHydrationWarning
                onChange={(e) => setTime(e.target.value)}
              >
                {windows
                  .filter((w) => w.active !== false || (w.time || w.start) === order.time)
                  .map((w) => {
                    const windowTime = w.time || w.start || ''
                    return (
                      <option key={w.id} value={windowTime}>
                        {windowTime} hs
                      </option>
                    )
                  })}
              </select>
            </div>
            <div>
              <label className={fieldLabel} htmlFor="edit-status">Estado</label>
              <select
                id="edit-status"
                className={input}
                value={status}
                suppressHydrationWarning
                onChange={(e) => setStatus(e.target.value as OrderStatus)}
              >
                <option value="pend">Pendiente</option>
                <option value="prep">Preparación</option>
                <option value="listo">Listo</option>
                <option value="entre">Entregado</option>
              </select>
            </div>
          </div>

          <div>
            <label className={fieldLabel} htmlFor="edit-note">Observaciones / Nota especial</label>
            <textarea
              id="edit-note"
              rows={2}
              className={`${input} resize-none`}
              value={note}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              suppressHydrationWarning
              onChange={(e) => setNote(e.target.value)}
              placeholder="Sin cebolla, bien cocida, etc."
            />
          </div>

          <div className="rounded-brand border border-line bg-cream p-3 text-[12px]">
            <div className="flex items-center justify-between mb-1.5">
              <div className="font-bold text-ink-s text-[12px] uppercase tracking-wider">
                Resumen de ítems:
              </div>
              <button
                type="button"
                onClick={() => {
                  startEditingOrder(order)
                  onClose()
                }}
                className="inline-flex items-center gap-1 rounded-brand bg-brand px-2.5 py-1 text-[11px] font-bold text-white shadow-xs hover:bg-brand-dark cursor-pointer transition-all active:scale-95"
              >
                <ShoppingCart className="h-3 w-3" /> Modificar en la carta →
              </button>
            </div>
            <div className="text-ink-s font-medium bg-paper/80 p-2 rounded border border-line-s/60">
              {order.detail}
            </div>
            <div className="mt-2 flex justify-between font-bold text-ink text-[13px]">
              <span>Total:</span>
              <span>{order.total}</span>
            </div>
          </div>

          {confirmDelete && (
            <div className="rounded-brand border border-danger-b bg-danger-bg p-3 text-[12px] text-danger">
              <div className="font-bold mb-1">¿Confirmas cancelar y eliminar este pedido?</div>
              <div className="flex gap-2 mt-2">
                <button
                  onClick={handleDelete}
                  className="rounded-brand bg-danger px-3 py-1 text-white font-bold text-[11px] hover:opacity-90"
                >
                  Sí, eliminar pedido
                </button>
                <button
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-brand border border-line bg-paper px-3 py-1 text-ink font-medium text-[11px]"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-line bg-cream px-4 py-3">
          {!confirmDelete ? (
            <button
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-brand border border-danger-b bg-transparent px-2.5 py-1.5 text-[11px] font-semibold text-danger hover:bg-danger-bg"
            >
              <Trash2 className="h-3.5 w-3.5" /> Eliminar
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded-brand border border-line-s bg-transparent px-3 py-1.5 text-[11px] font-semibold text-ink-s hover:bg-cream-dd"
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1.5 rounded-brand bg-brand px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-brand-dark"
            >
              <Save className="h-3.5 w-3.5" /> Guardar cambios
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
