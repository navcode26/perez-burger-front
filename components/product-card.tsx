'use client'

import { useState } from 'react'
import { Plus, X, MessageSquarePlus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatPrice, EXTRA_PATTY_PRICE } from '@/lib/data'

type Props = {
  id: string
  name: string
  description?: string
  price: number
  image?: string
  onAddCustomBurger: (patties: number, comment?: string) => void
}

export function ProductCard({
  id,
  name,
  description,
  price,
  image,
  onAddCustomBurger,
}: Props) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedOption, setSelectedOption] = useState<'simple' | 'doble' | 'triple'>('simple')
  const [extraPatty, setExtraPatty] = useState(false)
  const [showComment, setShowComment] = useState(false)
  const [comment, setComment] = useState('')

  // Calculate patty count
  const patties =
    selectedOption === 'simple'
      ? 1
      : selectedOption === 'doble'
        ? 2
        : extraPatty
          ? 4
          : 3

  const currentPrice = price + (patties - 1) * EXTRA_PATTY_PRICE

  const resetSelection = () => {
    setShowComment(false)
    setComment('')
    setExtraPatty(false)
    setSelectedOption('simple')
  }

  const handleCardClick = () => {
    setIsOpen(true)
  }

  const handleOptionSelect = (option: 'simple' | 'doble' | 'triple') => {
    setSelectedOption(option)
    if (option !== 'triple') {
      setExtraPatty(false)
    }
  }

  const handleAdd = () => {
    onAddCustomBurger(patties, comment.trim() || undefined)
    resetSelection()
    setIsOpen(false)
  }

  const handleClose = () => {
    setIsOpen(false)
    resetSelection()
  }

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation()
    onAddCustomBurger(1, undefined)
  }

  const sizeLabel =
    patties === 1
      ? 'Simple'
      : patties === 2
        ? 'Doble'
        : patties === 3
          ? 'Triple'
          : 'Triple + Extra'

  return (
    <>
      <div
        onClick={handleCardClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            handleCardClick()
          }
        }}
        className="group relative flex w-full flex-col overflow-hidden rounded-brand border border-line bg-cream text-left transition-all select-none hover:border-[#D41C24]/40 hover:bg-white cursor-pointer active:scale-[0.99] shadow-2xs"
      >
        {/* Foto cuadrada a ancho completo */}
        {image && (
          <div className="relative aspect-square w-full flex-shrink-0 overflow-hidden bg-white">
            <img
              src={image}
              alt={name}
              onError={(e) => {
                ;(e.target as HTMLImageElement).src = '/images/products/cheeseburger.jpg'
              }}
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
            />
          </div>
        )}

        {/* Nombre, descripción y precio apilados debajo */}
        <div className="flex flex-1 flex-col p-2.5">
          <span className="block text-[14px] font-bold text-black group-hover:text-[#D41C24] transition-colors leading-snug">
            {name}
          </span>
          {description && (
            <p className="mt-0.5 text-[12px] text-black line-clamp-2 leading-snug">{description}</p>
          )}
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="text-[12px] font-extrabold text-[#D41C24]">
              {formatPrice(price)}
            </span>
            <button
              type="button"
              onClick={handleQuickAdd}
              aria-label={`Agregar ${name} Simple`}
              className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-[6px] bg-[#c0392b] text-white transition-colors hover:bg-[#a5301f] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={3} />
            </button>
          </div>
        </div>
      </div>

      {/* Modal de selección de medallones */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[160] flex items-center justify-center bg-black/40 backdrop-blur-[3px] p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) handleClose()
          }}
        >
          <div className="w-full max-w-sm rounded-[10px] border border-line bg-paper shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-line bg-cream px-4 py-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {image && (
                  <div className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg border border-line bg-white overflow-hidden shadow-2xs">
                    <img
                      src={image}
                      alt={name}
                      onError={(e) => {
                        ;(e.target as HTMLImageElement).src = '/images/products/cheeseburger.jpg'
                      }}
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-ink truncate">{name}</div>
                  <div className="text-[12px] font-extrabold text-[#D41C24]">
                    {formatPrice(currentPrice)}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Cerrar"
                className="rounded p-1 text-ink-m hover:bg-cream-dd hover:text-ink cursor-pointer flex-shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 space-y-2.5">
              {/* Options Simple, Doble, Triple */}
              <div>
                <div className="mb-1.5 text-[12px] font-bold uppercase tracking-wider text-[#D41C24]">
                  Seleccionar medallones:
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { key: 'simple', label: 'Simple', priceDiff: 0 },
                      { key: 'doble', label: 'Doble', priceDiff: EXTRA_PATTY_PRICE },
                      { key: 'triple', label: 'Triple', priceDiff: EXTRA_PATTY_PRICE * 2 },
                    ] as const
                  ).map((opt) => {
                    const active = selectedOption === opt.key
                    const optPrice = price + opt.priceDiff
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => handleOptionSelect(opt.key)}
                        className={cn(
                          'flex flex-col items-center justify-center rounded-brand border py-1.5 px-1 text-center transition-all cursor-pointer select-none active:scale-[0.98]',
                          active
                            ? 'border-[#D41C24] bg-[#D41C24] text-white shadow-xs font-bold'
                            : 'border-line bg-cream text-ink hover:border-[#D41C24]/40 hover:bg-white',
                        )}
                      >
                        <span className="text-[11px] font-bold">{opt.label}</span>
                        <span
                          className={cn(
                            'text-[9px]',
                            active ? 'text-white/90 font-semibold' : 'text-ink-m',
                          )}
                        >
                          {formatPrice(optPrice)}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Extra patty checkbox for Triple */}
              {selectedOption === 'triple' && (
                <label className="flex items-center gap-2 rounded-brand border border-warn-b bg-warn-bg/50 px-2.5 py-1.5 cursor-pointer select-none transition-colors hover:bg-warn-bg">
                  <input
                    type="checkbox"
                    checked={extraPatty}
                    onChange={(e) => setExtraPatty(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-[#D41C24] cursor-pointer"
                  />
                  <span className="text-[11px] font-semibold text-ink flex-1">
                    Agregar medallón extra (+{formatPrice(EXTRA_PATTY_PRICE)})
                  </span>
                </label>
              )}

              {/* Comment / Aclaración toggle & input */}
              <div className="pt-0.5">
                {!showComment ? (
                  <button
                    type="button"
                    onClick={() => setShowComment(true)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#D41C24] hover:underline cursor-pointer"
                  >
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                    + Agregar comentario
                  </button>
                ) : (
                  <div className="space-y-1 rounded-brand border border-line bg-cream/50 p-2 animate-in fade-in duration-100">
                    <div className="flex items-center justify-between">
                      <span className="text-[12px] font-bold uppercase tracking-wider text-ink-m">
                        Aclaración / Comentario:
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowComment(false)
                          setComment('')
                        }}
                        className="text-[10px] font-semibold text-ink-m hover:text-danger cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                    <input
                      type="text"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Ej: Sin cebolla, bien cocida, sin aderezo..."
                      className="w-full rounded-brand border border-line bg-white px-2 py-1 text-[11px] text-ink outline-none focus:border-[#D41C24]"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAdd()
                        }
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="border-t border-line bg-cream px-4 py-2.5">
              <button
                type="button"
                onClick={handleAdd}
                className="flex w-full items-center justify-center gap-1.5 rounded-brand bg-[#D41C24] py-2 px-3 text-[12px] font-bold text-white shadow-xs hover:bg-[#a81219] transition-all active:scale-[0.99] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Agregar {sizeLabel} · {formatPrice(currentPrice)}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
