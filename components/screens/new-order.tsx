'use client'

import { useMemo, useState, useEffect } from 'react'
import { Minus, Plus, X, UtensilsCrossed } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  formatPrice,
  EXTRA_PATTY_PRICE,
  type CartItem,
  type CatalogProduct,
} from '@/lib/data'
import { ProductCard } from '@/components/product-card'
import { Cart } from '@/components/cart'
import { useApp } from '@/lib/store'

const qtyBtn =
  'flex h-[22px] w-[22px] items-center justify-center rounded-[5px] border border-line-s bg-white text-ink transition-colors hover:border-[#D41C24] hover:text-[#D41C24] cursor-pointer'

export function NewOrderScreen() {
  const {
    products,
    categories,
    windows,
    orders,
    availableWindows,
    selectedWindowForNewOrder,
    setSelectedWindowForNewOrder,
    createOrder,
    updateOrder,
    editingOrderId,
    setEditingOrderId,
    cancelEditingOrder,
    setActiveTab,
    showToast,
  } = useApp()

  const [cliente, setCliente] = useState('')
  const [telefono, setTelefono] = useState('')
  const [selectedTime, setSelectedTime] = useState<string | null>(null)
  const [items, setItems] = useState<CartItem[]>([])
  const [note, setNote] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)

  // Dip selection modal state for products that include a free dip (e.g. Boniatos + dip)
  const [selectedProductForDip, setSelectedProductForDip] = useState<CatalogProduct | null>(null)

  // Active category tab in the catalog
  const [activeCatId, setActiveCatId] = useState<string | null>(null)

  // Order being edited (if in edit mode)
  const orderToEdit = useMemo(
    () => (editingOrderId ? orders.find((o) => o.id === editingOrderId) ?? null : null),
    [editingOrderId, orders],
  )

  // Pre-populate fields when entering edit mode
  useEffect(() => {
    if (orderToEdit) {
      setCliente(orderToEdit.name || '')
      setTelefono(orderToEdit.phone || '')
      setSelectedTime(orderToEdit.time || null)
      setNote(orderToEdit.note || '')

      if (orderToEdit.items && orderToEdit.items.length > 0) {
        setItems(orderToEdit.items.map((i) => ({ ...i })))
      } else {
        // Fallback: parse detail if items array was empty
        const parsedItems: CartItem[] = []
        const parts = orderToEdit.detail.split(' · ')
        parts.forEach((p, idx) => {
          const matchQty = p.match(/^(\d+)×\s*(.*)$/)
          const qty = matchQty ? parseInt(matchQty[1], 10) : 1
          const rawName = matchQty ? matchQty[2] : p

          // try to match product
          const matchedProd = products.find(
            (prod) => prod.name.toLowerCase() === rawName.toLowerCase(),
          )
          parsedItems.push({
            id: matchedProd ? `prod-${matchedProd.id}` : `legacy-${idx}`,
            name: rawName,
            price: matchedProd ? matchedProd.price : 0,
            qty,
            patties: 1,
          })
        })
        setItems(parsedItems)
      }
    } else {
      // Reset when not editing
      setCliente('')
      setTelefono('')
      setSelectedTime(null)
      setItems([])
      setNote('')
      setValidationError(null)
    }
  }, [orderToEdit, products])

  // Sync selectedWindowForNewOrder with local selectedTime state
  useEffect(() => {
    if (selectedWindowForNewOrder) {
      setSelectedTime(selectedWindowForNewOrder)
      setSelectedWindowForNewOrder(null)
    } else if (!editingOrderId && !selectedTime && availableWindows.length > 0) {
      const firstAvailable = availableWindows.find((w) => !w.full)
      if (firstAvailable) setSelectedTime(firstAvailable.time)
    }
  }, [selectedWindowForNewOrder, availableWindows, selectedTime, setSelectedWindowForNewOrder, editingOrderId])

  // Active burger products (strictly products with isBurger: true)
  const activeBurgers = useMemo(() => {
    return products.filter((p) => p.active && Boolean(p.isBurger))
  }, [products])

  // Active dip products for the free-dip selection modal (strictly from categories with isDip === true)
  const activeDips = useMemo(() => {
    const dipKeys = new Set<string>()
    categories.forEach((c) => {
      if (c.isDip) {
        if (c.name) dipKeys.add(c.name.trim().toLowerCase())
        if (c.id) dipKeys.add(c.id.trim().toLowerCase())
      }
    })

    return products.filter((p) => {
      if (!p.active) return false
      const pCat = (p.category || '').trim().toLowerCase()
      return dipKeys.has(pCat)
    })
  }, [products, categories])

  // Categories that have at least one active product, with their products pre-filtered
  const catsWithProducts = useMemo(() => {
    return categories
      .map((cat) => {
        const catNameLower = (cat.name || '').trim().toLowerCase()
        const catIdLower = (cat.id || '').trim().toLowerCase()
        const catProducts = products.filter((p) => {
          if (!p.active) return false
          const pCat = (p.category || '').trim().toLowerCase()
          return pCat === catNameLower || pCat === catIdLower
        })
        return { cat, catNameLower, catProducts }
      })
      .filter((c) => c.catProducts.length > 0)
  }, [categories, products])

  const activeCategoryData = useMemo(() => {
    if (catsWithProducts.length === 0) return null
    return catsWithProducts.find((c) => c.cat.id === activeCatId) ?? catsWithProducts[0]
  }, [catsWithProducts, activeCatId])

  // Count burgers currently in cart
  const cartBurgerCount = useMemo(() => {
    return items.reduce((sum, item) => {
      const matchedProd = products.find(
        (p) =>
          p.id === item.id ||
          p.id === item.baseId ||
          p.id === item.id.replace('prod-', '') ||
          p.name.toLowerCase() === item.name.toLowerCase(),
      )
      const isBurger =
        Boolean(matchedProd?.isBurger) ||
        item.id.startsWith('burger-') ||
        item.patties !== undefined ||
        activeBurgers.some((b) => item.name.toLowerCase().includes(b.name.toLowerCase()) || b.id === item.baseId)
      return isBurger ? sum + item.qty : sum
    }, 0)
  }, [items, products, activeBurgers])

  // Compute effective available burger capacity for selected time slot
  const selectedWindowConfig = useMemo(
    () => windows.find((w) => (w.time || w.start) === selectedTime) ?? null,
    [windows, selectedTime],
  )

  const effectiveAvailableBurgers = useMemo(() => {
    if (!selectedTime || !selectedWindowConfig) return 20
    const capacity = selectedWindowConfig.capacity || 20

    // Count burgers from other orders in this time window
    const otherOrdersInWindow = orders.filter(
      (o) => o.time === selectedTime && o.id !== editingOrderId,
    )
    const otherBurgers = otherOrdersInWindow.reduce(
      (sum, o) => sum + (o.burgerCount ?? 1),
      0,
    )

    return Math.max(0, capacity - otherBurgers)
  }, [selectedTime, selectedWindowConfig, orders, editingOrderId])

  // Check if adding more burgers is allowed
  const isBurgerLimitReached = cartBurgerCount >= effectiveAvailableBurgers

  const changeQty = (id: string, name: string, price: number, delta: number) => {
    const prod = products.find(
      (p) => `prod-${p.id}` === id || p.id === id || p.name.toLowerCase() === name.toLowerCase(),
    )
    const isBurgerItem = Boolean(prod?.isBurger) || id.startsWith('burger-')
    if (delta > 0 && isBurgerItem && isBurgerLimitReached) {
      setValidationError(
        `Capacidad máxima alcanzada (${effectiveAvailableBurgers} hamburguesas para las ${selectedTime}).`,
      )
      return
    }
    setValidationError(null)
    setItems((prev) => {
      const existing = prev.find((i) => i.id === id)
      if (!existing) {
        if (delta <= 0) return prev
        return [...prev, { id, name, price, qty: delta }]
      }
      const nextQty = existing.qty + delta
      if (nextQty <= 0) return prev.filter((i) => i.id !== id)
      return prev.map((i) => (i.id === id ? { ...i, qty: nextQty } : i))
    })
  }

  const addCustomBurger = (
    burger: { id: string; name: string; price: number },
    patties: number,
    comment?: string,
  ) => {
    if (isBurgerLimitReached) {
      setValidationError(
        `Has alcanzado la capacidad máxima de ${effectiveAvailableBurgers} hamburguesas para las ${selectedTime}.`,
      )
      return
    }

    setValidationError(null)
    const calculatedPrice = burger.price + (patties - 1) * EXTRA_PATTY_PRICE
    const sizeLabel =
      patties === 1
        ? 'Simple'
        : patties === 2
          ? 'Doble'
          : patties === 3
            ? 'Triple'
            : 'Triple + Extra'
    const cleanComment = comment?.trim() || ''
    const itemId = cleanComment
      ? `burger-${burger.id}-${patties}p-${Date.now()}`
      : `burger-${burger.id}-${patties}p`
    const itemName = `${burger.name} (${sizeLabel})`

    setItems((prev) => {
      if (!cleanComment) {
        const existing = prev.find((i) => i.id === itemId && !i.comment)
        if (existing) {
          return prev.map((i) => (i.id === itemId ? { ...i, qty: i.qty + 1 } : i))
        }
      }
      return [
        ...prev,
        {
          id: itemId,
          name: itemName,
          price: calculatedPrice,
          qty: 1,
          patties,
          baseId: burger.id,
          comment: cleanComment || undefined,
        },
      ]
    })
  }

  // Handler for products that include a free dip (e.g. Boniatos + dip)
  const addComboWithDip = (prod: CatalogProduct, dipName: string) => {
    const isNoDip = !dipName || dipName.toLowerCase().includes('sin dip') || dipName === 'Sin dip'
    const dipSlug = isNoDip ? 'sin-dip' : dipName.toLowerCase().replace(/\s+/g, '-')
    const itemId = `combo-${prod.id}-${dipSlug}`
    const dipLabel = isNoDip ? 'Sin dip' : `Dip ${dipName}`
    const cleanBaseName = prod.name.replace(/\s*\+\s*dip\b/i, '').trim()
    const displayName = `${cleanBaseName} (${dipLabel})`

    setItems((prev) => {
      const existing = prev.find((i) => i.id === itemId)
      if (existing) {
        return prev.map((i) => (i.id === itemId ? { ...i, qty: i.qty + 1 } : i))
      }
      return [
        ...prev,
        {
          id: itemId,
          name: displayName,
          price: prod.price,
          qty: 1,
          selectedDip: isNoDip ? 'Sin dip' : dipName,
          baseId: prod.id,
        },
      ]
    })
    setSelectedProductForDip(null)
  }

  const adjustCartItemQty = (id: string, delta: number) => {
    // Check burger limit if increasing quantity of a burger
    const item = items.find((i) => i.id === id)
    const matchedProd = products.find(
      (p) =>
        p.id === item?.id ||
        p.id === item?.baseId ||
        p.id === item?.id.replace('prod-', '') ||
        p.name.toLowerCase() === item?.name.toLowerCase(),
    )
    const isBurgerItem =
      item &&
      (Boolean(matchedProd?.isBurger) ||
        item.id.startsWith('burger-') ||
        item.patties !== undefined ||
        activeBurgers.some((b) => item.name.toLowerCase().includes(b.name.toLowerCase()) || b.id === item.baseId))

    if (delta > 0 && isBurgerItem && isBurgerLimitReached) {
      setValidationError(
        `Capacidad máxima alcanzada (${effectiveAvailableBurgers} hamburguesas para las ${selectedTime}).`,
      )
      return
    }

    setValidationError(null)
    setItems((prev) => {
      const existing = prev.find((i) => i.id === id)
      if (!existing) return prev
      const nextQty = existing.qty + delta
      if (nextQty <= 0) {
        return prev.filter((i) => i.id !== id)
      }
      return prev.map((i) => (i.id === id ? { ...i, qty: nextQty } : i))
    })
  }

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  const handleClienteChange = (v: string) => {
    setCliente(v)
    if (validationError) setValidationError(null)
  }

  const handleSelectTime = (time: string) => {
    setSelectedTime(time)
    setValidationError(null)
  }

  const total = useMemo(() => items.reduce((sum, i) => sum + i.price * i.qty, 0), [items])
  const count = useMemo(() => items.reduce((sum, i) => sum + i.qty, 0), [items])

  const reset = () => {
    if (editingOrderId) {
      cancelEditingOrder()
    } else {
      setItems([])
      setNote('')
      setCliente('')
      setTelefono('')
      setValidationError(null)
    }
  }

  const handleConfirmOrSave = () => {
    if (!cliente.trim()) {
      setValidationError('Por favor ingresa el nombre y apellido del cliente.')
      return
    }
    if (items.length === 0) {
      setValidationError('Debes agregar al menos un ítem al pedido.')
      return
    }
    if (!selectedTime) {
      setValidationError('Debes seleccionar un horario de retiro.')
      return
    }
    if (cartBurgerCount > effectiveAvailableBurgers) {
      setValidationError(
        `Has seleccionado ${cartBurgerCount} hamburguesas, pero el cupo disponible es de ${effectiveAvailableBurgers} para las ${selectedTime}.`,
      )
      return
    }

    setValidationError(null)
    const fullName = cliente.trim()
    const detailParts: string[] = []
    let totalAmt = 0

    items.forEach((item) => {
      totalAmt += item.price * item.qty
      const commentPart = item.comment ? ` [${item.comment}]` : ''
      detailParts.push(`${item.qty > 1 ? `${item.qty}× ` : ''}${item.name}${commentPart}`)
    })

    if (editingOrderId && orderToEdit) {
      // Update existing order
      updateOrder(editingOrderId, {
        name: fullName,
        phone: telefono.trim() || undefined,
        time: selectedTime,
        items: items.map((i) => ({ ...i })),
        detail: detailParts.join(' · ') || 'Sin detalle',
        total: formatPrice(totalAmt),
        totalAmount: totalAmt,
        burgerCount: Math.max(cartBurgerCount, 1),
        note: note.trim() || undefined,
      })

      showToast(`Pedido ${orderToEdit.num} actualizado correctamente`, 'success')
      setEditingOrderId(null)
      setActiveTab('pedidos')
    } else {
      // Create new order
      createOrder({
        name: fullName,
        phone: telefono.trim() || undefined,
        time: selectedTime,
        items,
        note: note.trim() || undefined,
      })

      reset()
      setActiveTab('pedidos')
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-3 lg:flex-row lg:overflow-hidden">
      <div className="flex min-w-0 flex-1 flex-col lg:min-h-0 lg:overflow-hidden">
        {/* Catálogo con tabs por categoría */}
        <div className="flex min-h-0 flex-1 flex-col rounded-[10px] border border-line bg-white p-3.5 shadow-2xs">
          {activeCategoryData && (
            <>
              <div className="mb-2 flex shrink-0 items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 overflow-x-auto">
                  {catsWithProducts.map(({ cat }) => {
                    const isActiveTab = activeCategoryData.cat.id === cat.id
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveCatId(cat.id)}
                        className={cn(
                          'shrink-0 rounded-brand px-3 py-1.5 text-[12px] font-bold uppercase tracking-[0.04em] transition-colors cursor-pointer',
                          isActiveTab
                            ? 'bg-[#D41C24] text-white shadow-xs'
                            : 'bg-cream text-ink-s hover:bg-cream-d hover:text-ink',
                        )}
                      >
                        {cat.name}
                      </button>
                    )
                  })}
                </div>
                {activeCategoryData.catProducts.some((p) => p.isBurger) && (
                  <span className="hidden shrink-0 text-[12px] text-ink-m sm:inline">
                    Click en la card para configurar medallones y comentarios
                  </span>
                )}
              </div>

              <div className="grid flex-1 min-h-0 grid-cols-[repeat(auto-fill,minmax(160px,1fr))] content-start gap-3 overflow-y-auto pb-1">
                {activeCategoryData.catProducts.map((prod) => {
                  const cat = activeCategoryData.cat
                  const catNameLower = activeCategoryData.catNameLower

                  if (prod.isBurger) {
                    return (
                      <ProductCard
                        key={prod.id}
                        id={prod.id}
                        name={prod.name}
                        description={prod.description}
                        price={prod.price}
                        image={prod.image}
                        onAddCustomBurger={(patties, comment) => addCustomBurger(prod, patties, comment)}
                      />
                    )
                  }

                  const isDipProduct = Boolean(
                    cat.isDip ||
                    catNameLower.includes('dip') ||
                    catNameLower.includes('salsa') ||
                    activeDips.some((d) => d.id === prod.id),
                  )

                  const id = `prod-${prod.id}`
                  // Items for this product in cart (including combinations with dips)
                  const cartVariants = items.filter(
                    (i) => i.id === id || i.baseId === prod.id || i.id.startsWith(`combo-${prod.id}`),
                  )
                  const totalInCart = cartVariants.reduce((s, i) => s + i.qty, 0)
                  const selected = !isDipProduct && !prod.includesDip && totalInCart > 0

                  const handleCardClick = () => {
                    if (prod.includesDip) {
                      setSelectedProductForDip(prod)
                    } else {
                      changeQty(id, prod.name, prod.price, 1)
                    }
                  }

                  return (
                    <div
                      key={prod.id}
                      onClick={handleCardClick}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          handleCardClick()
                        }
                      }}
                      className={cn(
                        'flex w-full flex-col overflow-hidden rounded-brand border text-left transition-all cursor-pointer select-none active:scale-[0.98]',
                        selected
                          ? 'border-[#D41C24] bg-[#fceaea]/50 shadow-xs ring-1 ring-[#D41C24]/30'
                          : 'border-line bg-cream hover:border-[#D41C24]/40 hover:bg-white shadow-2xs',
                      )}
                    >
                      <div className="relative aspect-square w-full flex-shrink-0 overflow-hidden bg-white">
                        <img
                          src={prod.image || '/images/products/placeholder-food.jpg'}
                          alt={prod.name}
                          onError={(e) => {
                            ; (e.target as HTMLImageElement).src = '/images/products/placeholder-food.jpg'
                          }}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex flex-1 flex-col p-2.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={cn('text-[14px] font-bold text-black leading-snug', selected && 'text-[#D41C24]')}>
                            {prod.name}
                          </span>
                          {prod.includesDip && (
                            <span className="inline-flex items-center gap-0.5 rounded bg-warn-bg px-1.5 py-0.2 text-[8px] font-bold text-warn border border-warn-b shrink-0">
                              <UtensilsCrossed className="h-2 w-2" /> Dip incluido
                            </span>
                          )}
                        </div>
                        {prod.description && prod.description !== '—' && (
                          <div className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-black">{prod.description}</div>
                        )}
                        <div className="mt-1 text-[12px] font-extrabold text-[#D41C24]">{formatPrice(prod.price)}</div>

                        {selected ? (
                          <div
                            className="mt-2 flex items-center justify-center gap-1.5 border-t border-line/60 pt-1.5"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              aria-label={`Restar ${prod.name}`}
                              className={cn(qtyBtn, 'border-[#D41C24]/30 bg-white text-[#D41C24] hover:border-[#D41C24]')}
                              onClick={() => changeQty(id, prod.name, prod.price, -1)}
                            >
                              <Minus className="h-2.5 w-2.5" />
                            </button>
                            <span className="min-w-[16px] text-center text-[12px] font-bold text-[#D41C24]">
                              {totalInCart}
                            </span>
                            <button
                              type="button"
                              aria-label={`Sumar ${prod.name}`}
                              className={cn(qtyBtn, 'border-[#D41C24]/30 bg-white text-[#D41C24] hover:border-[#D41C24]')}
                              onClick={() => changeQty(id, prod.name, prod.price, 1)}
                            >
                              <Plus className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Cart sidebar */}
      <div className="lg:w-[420px] lg:shrink-0 lg:min-h-0">
        <Cart
          editingOrderNum={orderToEdit?.num ?? null}
          onCancelEdit={cancelEditingOrder}
          validationError={validationError}
          cliente={cliente}
          telefono={telefono}
          onClienteChange={handleClienteChange}
          onTelefonoChange={setTelefono}
          windows={windows}
          orders={orders}
          editingOrderId={editingOrderId}
          selectedTime={selectedTime}
          onSelectTime={handleSelectTime}
          cartBurgerCount={cartBurgerCount}
          effectiveAvailableBurgers={effectiveAvailableBurgers}
          isBurgerLimitReached={isBurgerLimitReached}
          items={items}
          total={total}
          count={count}
          note={note}
          onNote={setNote}
          onRemove={removeItem}
          onQtyChange={adjustCartItemQty}
          onConfirm={handleConfirmOrSave}
          onCancel={reset}
          confirmText={
            editingOrderId && orderToEdit
              ? `Guardar cambios (${orderToEdit.num})`
              : 'Confirmar pedido'
          }
          cancelText={editingOrderId ? 'Descartar cambios' : 'Vaciar pedido'}
        />
      </div>

      {/* Free Included Dip Selection Modal */}
      {selectedProductForDip && (
        <div
          className="fixed inset-0 z-[160] flex items-center justify-center bg-black/40 backdrop-blur-[3px] p-4 animate-in fade-in duration-150"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProductForDip(null)
          }}
        >
          <div className="w-full max-w-sm rounded-[10px] border border-line bg-paper shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-line bg-cream px-4 py-3">
              <div className="flex items-center gap-2 min-w-0">
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-ink truncate">
                    {selectedProductForDip.name}
                  </div>
                  <div className="text-[12px] text-ink-m font-semibold">
                    {formatPrice(selectedProductForDip.price)} · Dip incluido sin cargo
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedProductForDip(null)}
                aria-label="Cerrar"
                className="rounded p-1 text-ink-m hover:bg-cream-dd hover:text-ink cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div className="text-[12px] font-bold text-ink">
                Elegí el dip o salsa para este producto:
              </div>

              {activeDips.length === 0 ? (
                <div className="rounded-brand border border-line bg-cream p-3 text-left space-y-2">
                  <div className="text-[12px] font-bold text-ink flex items-center gap-1.5">
                    <span>No hay dips configurados en el Catálogo</span>
                  </div>
                  <p className="text-[11px] text-ink-s leading-relaxed">
                    Para que aparezcan salsas en esta lista, deben existir productos activos asignados a una categoría de <strong>Dips</strong> o <strong>Salsas</strong> en el Catálogo.
                  </p>
                  <div className="flex items-center justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProductForDip(null)
                        setActiveTab('carta')
                      }}
                      className="inline-flex items-center gap-1 rounded-brand border border-line-s bg-paper px-2.5 py-1.5 text-[11px] font-semibold text-ink hover:bg-cream-d cursor-pointer transition-colors"
                    >
                      Ir al Catálogo
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2">
                  {activeDips.map((dip) => (
                    <button
                      key={dip.id}
                      type="button"
                      onClick={() => addComboWithDip(selectedProductForDip, dip.name)}
                      className="flex items-center justify-between rounded-brand border border-line bg-paper p-3 text-left transition-all hover:border-brand hover:bg-brand-light/30 cursor-pointer group active:scale-[0.99]"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="relative flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md border border-line bg-cream overflow-hidden shadow-2xs">
                          <img
                            src={dip.image || '/images/products/dip-cheddar.jpg'}
                            alt={dip.name}
                            onError={(e) => {
                              ; (e.target as HTMLImageElement).src = '/images/products/placeholder-food.jpg'
                            }}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <span className="text-[13px] font-bold text-ink group-hover:text-brand">
                          Dip {dip.name}
                        </span>
                      </div>
                      <span className="rounded bg-ok-bg px-2 py-0.5 text-[10px] font-bold text-ok border border-ok-b">
                        Gratis
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => addComboWithDip(selectedProductForDip, 'Sin dip')}
                className="w-full flex items-center justify-between rounded-brand border border-line-s bg-paper p-2.5 text-left transition-all hover:bg-cream text-ink-s cursor-pointer"
              >
                <span className="text-[12px] font-medium text-ink-s">Sin dip / salsa</span>
                <span className="text-[12px] text-ink-m">Opcional</span>
              </button>
            </div>

            <div className="border-t border-line bg-cream px-4 py-2.5 text-right">
              <button
                onClick={() => setSelectedProductForDip(null)}
                className="rounded-brand border border-line-s bg-paper px-3 py-1.5 text-[11px] font-semibold text-ink-s hover:bg-cream-dd cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
