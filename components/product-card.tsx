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

  const handleCardClick = () => {
    if (!isOpen) {
      setIsOpen(true)
    }
  }

  const handleOptionSelect = (option: 'simple' | 'doble' | 'triple') => {
    setSelectedOption(option)
    if (option !== 'triple') {
      setExtraPatty(false)
    }
  }

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation()
    onAddCustomBurger(patties, comment.trim() || undefined)

    // Reset state & hide comment field upon adding
    setComment('')
    setShowComment(false)
    setExtraPatty(false)
    setSelectedOption('simple')
    setIsOpen(false)
  }

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation()
    setIsOpen(false)
    setShowComment(false)
    setComment('')
    setExtraPatty(false)
    setSelectedOption('simple')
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
    <div
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (!isOpen && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          setIsOpen(true)
        }
      }}
      className={cn(
        'group relative flex flex-col justify-between rounded-brand border p-3 text-left transition-all select-none',
        isOpen
          ? 'border-[#D41C24] bg-white shadow-sm ring-2 ring-[#D41C24]/25'
          : 'border-line bg-cream hover:border-[#D41C24]/40 hover:bg-white cursor-pointer active:scale-[0.99] shadow-2xs',
      )}
    >
      {/* Botón de cerrar/cancelar arriba a la derecha */}
      {isOpen && (
        <button
          type="button"
          onClick={handleClose}
          aria-label="Cerrar opciones"
          className="absolute top-2.5 right-2.5 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-cream-d/90 text-ink-m hover:bg-danger-bg hover:text-danger cursor-pointer transition-colors shadow-2xs"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2.5} />
        </button>
      )}

      {/* Header: Photo, Name, description & price */}
      <div className={cn('w-full', isOpen && 'pr-7')}>
        <div className="flex items-start gap-2.5">
          {image && (
            <div className="relative flex h-11 w-11 sm:h-12 sm:w-12 flex-shrink-0 items-center justify-center rounded-lg border border-line bg-white overflow-hidden shadow-2xs">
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
          <div className="min-w-0 flex-1">
            <span className="block text-[13px] font-bold text-ink group-hover:text-[#D41C24] transition-colors leading-snug">
              {name}
            </span>
            {description && (
              <p className="mt-0.5 text-[11px] text-ink-m line-clamp-2 leading-snug">{description}</p>
            )}
            <div className="mt-1 text-[13px] font-extrabold text-[#D41C24]">
              {formatPrice(isOpen ? currentPrice : price)}
            </div>
          </div>
        </div>
      </div>

      {/* Expanded Selection Mode */}
      {isOpen && (
        <div
          className="mt-3 space-y-2.5 border-t border-line/70 pt-2.5 animate-in fade-in duration-150"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Options Simple, Doble, Triple */}
          <div>
            <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#D41C24]">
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
                  <span className="text-[10px] font-bold uppercase tracking-wider text-ink-m">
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
                      handleAdd(e as any)
                    }
                  }}
                />
              </div>
            )}
          </div>

          {/* Action Button: Add to Cart */}
          <div className="pt-1 flex gap-2">
            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 flex items-center justify-center gap-1.5 rounded-brand bg-[#D41C24] py-2 px-3 text-[12px] font-bold text-white shadow-xs hover:bg-[#a81219] transition-all active:scale-[0.99] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Agregar {sizeLabel} · {formatPrice(currentPrice)}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
