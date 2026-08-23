'use client'

import { useState, useMemo, useEffect } from 'react'
import {
  Pencil,
  Plus,
  Trash2,
  Search,
  X,
  Tags,
  Check,
  Flame,
  Package,
  UtensilsCrossed,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatPrice, type CatalogProduct, type CategoryConfig } from '@/lib/data'
import { useApp } from '@/lib/store'
import { ImagePicker } from '@/components/image-picker'

const fieldLabel = 'mb-1 block text-[10px] font-bold uppercase tracking-[0.06em] text-ink-m'
const input =
  'w-full rounded-brand border border-line bg-paper px-2.5 py-2 text-[13px] text-ink outline-none transition-colors focus:border-brand'
const btnPrimary =
  'inline-flex items-center gap-1.5 rounded-brand border border-brand bg-brand px-3.5 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-brand-dark cursor-pointer shadow-2xs'
const btnGhost =
  'inline-flex items-center gap-1.5 rounded-brand border border-line-s bg-paper px-3.5 py-2 text-[12px] font-semibold text-ink-s transition-colors hover:bg-cream hover:text-ink cursor-pointer'
const iconBtn =
  'flex h-7 w-7 items-center justify-center rounded-md border border-line bg-transparent text-ink-m transition-colors hover:border-line-s hover:bg-cream hover:text-ink cursor-pointer'

const categoryColorClasses: Record<string, { bg: string; text: string; border: string }> = {
  brand: { bg: 'bg-[#fff3e0]', text: 'text-[#8a4500]', border: 'border-[#ffcc80]' },
  success: { bg: 'bg-ok-bg', text: 'text-ok', border: 'border-ok-b' },
  info: { bg: 'bg-info-bg', text: 'text-info', border: 'border-info-b' },
  warn: { bg: 'bg-warn-bg', text: 'text-warn', border: 'border-warn-b' },
  purple: { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-300' },
  pink: { bg: 'bg-pink-100', text: 'text-pink-700', border: 'border-pink-300' },
}

const availableColors = [
  { id: 'brand', label: 'Naranja', bg: 'bg-brand' },
  { id: 'success', label: 'Verde', bg: 'bg-ok' },
  { id: 'info', label: 'Azul', bg: 'bg-blue' },
  { id: 'warn', label: 'Amarillo', bg: 'bg-warn' },
  { id: 'purple', label: 'Violeta', bg: 'bg-purple-600' },
  { id: 'pink', label: 'Rosa', bg: 'bg-pink-500' },
]

export function CatalogScreen() {
  const {
    products,
    categories,
    addProduct,
    updateProduct,
    toggleProductActive,
    deleteProduct,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useApp()

  // Right side panel mode: 'product' | 'categories' | null
  const [panelMode, setPanelMode] = useState<'product' | 'categories' | null>(null)

  // Product form state
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<string>('Burger')
  const [image, setImage] = useState('')
  const [isBurger, setIsBurger] = useState(false)
  const [includesDip, setIncludesDip] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  // Filters
  const [search, setSearch] = useState('')
  const [selectedCat, setSelectedCat] = useState<string>('All')

  // Category Manager form state
  const [editingCatId, setEditingCatId] = useState<string | null>(null)
  const [catName, setCatName] = useState('')
  const [catIsDip, setCatIsDip] = useState(false)
  const [catColor, setCatColor] = useState('brand')
  const [catError, setCatError] = useState<string | null>(null)

  // Escape key handler for drawer/panel
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && panelMode !== null) {
        closePanel()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [panelMode])

  // Ensure default category is valid
  const effectiveCategory = useMemo(() => {
    const target = category.trim().toLowerCase()
    if (categories.some((c) => c.name.trim().toLowerCase() === target || c.id.trim().toLowerCase() === target)) {
      return category
    }
    return categories[0]?.name || 'Burger'
  }, [category, categories])

  const getDefaultImageFor = (catNameStr: string) => {
    const lower = catNameStr.toLowerCase()
    if (lower.includes('burger') || lower.includes('hamburguesa')) return '/images/products/cheeseburger.jpg'
    if (lower.includes('extra') || lower.includes('papa') || lower.includes('guarnicion')) return '/images/products/papas-fritas.jpg'
    if (lower.includes('bebida') || lower.includes('trago') || lower.includes('cerveza')) return '/images/products/heineken.jpg'
    if (lower.includes('dip') || lower.includes('salsa') || lower.includes('aderezo')) return '/images/products/dip-cheddar.jpg'
    return '/images/products/placeholder-food.jpg'
  }

  const openCreateProduct = () => {
    resetForm()
    setPanelMode('product')
  }

  const startEdit = (p: CatalogProduct) => {
    setEditingId(p.id)
    setName(p.name)
    setPrice(p.price.toString())
    setDescription(p.description)
    setCategory(p.category)
    setImage(p.image || '')
    setIsBurger(Boolean(p.isBurger))
    setIncludesDip(Boolean(p.includesDip))
    setFormError(null)
    setPanelMode('product')
  }

  const resetForm = () => {
    setEditingId(null)
    setName('')
    setPrice('')
    setDescription('')
    setCategory(categories[0]?.name || 'Burger')
    setImage('')
    setIsBurger(false)
    setIncludesDip(false)
    setFormError(null)
  }

  const openCategoryPanel = () => {
    resetCatForm()
    setPanelMode('categories')
  }

  const resetCatForm = () => {
    setEditingCatId(null)
    setCatName('')
    setCatIsDip(false)
    setCatColor('brand')
    setCatError(null)
  }

  const closePanel = () => {
    resetForm()
    resetCatForm()
    setPanelMode(null)
  }

  const handleSaveProduct = () => {
    if (!name.trim()) {
      setFormError('Ingresa el nombre del producto.')
      return
    }

    const numPrice = parseInt(price.replace(/[^0-9]/g, ''), 10) || 0
    if (numPrice <= 0) {
      setFormError('Ingresa un precio válido mayor a 0.')
      return
    }

    const finalImage = image.trim() || getDefaultImageFor(effectiveCategory)

    if (editingId) {
      updateProduct(editingId, {
        name: name.trim(),
        price: numPrice,
        description: description.trim(),
        category: effectiveCategory,
        image: finalImage,
        isBurger: Boolean(isBurger),
        includesDip: Boolean(includesDip),
        active: true,
      })
    } else {
      addProduct({
        name: name.trim(),
        price: numPrice,
        description: description.trim(),
        category: effectiveCategory,
        image: finalImage,
        active: true,
        isBurger: Boolean(isBurger),
        includesDip: Boolean(includesDip),
      })
    }

    closePanel()
  }

  const handleDeleteProduct = (id: string, prodName: string) => {
    if (window.confirm(`¿Seguro que deseas eliminar "${prodName}" del catálogo?`)) {
      deleteProduct(id)
      if (editingId === id && panelMode === 'product') closePanel()
    }
  }

  const startEditCategory = (cat: CategoryConfig) => {
    setEditingCatId(cat.id)
    setCatName(cat.name)
    setCatIsDip(Boolean(cat.isDip))
    setCatColor(cat.color || 'brand')
    setCatError(null)
  }

  const handleSaveCategory = () => {
    if (!catName.trim()) {
      setCatError('Ingresa un nombre para la categoría.')
      return
    }

    // Check duplicate name
    const isDuplicate = categories.some(
      (c) =>
        c.id !== editingCatId &&
        c.name.trim().toLowerCase() === catName.trim().toLowerCase(),
    )
    if (isDuplicate) {
      setCatError('Ya existe una categoría con ese nombre.')
      return
    }

    if (editingCatId) {
      updateCategory(editingCatId, {
        name: catName.trim(),
        isDip: catIsDip,
        color: catColor,
      })
    } else {
      addCategory({
        name: catName.trim(),
        isDip: catIsDip,
        color: catColor,
      })
    }

    resetCatForm()
  }

  const handleDeleteCategory = (cat: CategoryConfig) => {
    deleteCategory(cat.id)
  }

  const getTagStyle = (catNameStr: string) => {
    const target = (catNameStr || '').trim().toLowerCase()
    const config = categories.find(
      (c) =>
        c.name.trim().toLowerCase() === target ||
        c.id.trim().toLowerCase() === target,
    )
    const colorKey = config?.color || 'brand'
    return categoryColorClasses[colorKey] || categoryColorClasses.brand
  }

  const filteredProducts = useMemo(() => {
    const selCatLower = selectedCat.trim().toLowerCase()
    return products.filter((p) => {
      const pCat = (p.category || '').trim().toLowerCase()
      const matchCat =
        selectedCat === 'All' ||
        pCat === selCatLower ||
        categories.some(
          (c) =>
            c.name.trim().toLowerCase() === selCatLower &&
            (pCat === c.name.trim().toLowerCase() || pCat === c.id.trim().toLowerCase()),
        )
      const matchSearch =
        !search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase())
      return matchCat && matchSearch
    })
  }, [products, selectedCat, search, categories])

  return (
    <div className="flex h-full gap-0 lg:gap-4 overflow-hidden">
      {/* Main Catalog View */}
      <div className="min-w-0 flex-1 overflow-y-auto pr-1">
        {/* Header with Search & Category Manager Button */}
        <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold text-ink">Catálogo de Productos</h2>
            <p className="text-[11px] text-ink-m">
              Gestiona la disponibilidad, precios, categorías y fotos del menú en tiempo real.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={openCategoryPanel}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-brand border px-3 py-2 text-[12px] font-bold transition-all cursor-pointer shadow-2xs',
                panelMode === 'categories'
                  ? 'border-brand bg-brand-light text-brand ring-1 ring-brand/30'
                  : 'border-line-s bg-paper text-ink hover:bg-cream hover:border-brand',
              )}
            >
              <Tags className="h-4 w-4 text-brand" /> Gestionar Categorías ({categories.length})
            </button>

            <button
              className={cn(
                btnPrimary,
                panelMode === 'product' && !editingId && 'ring-2 ring-brand/40',
              )}
              onClick={openCreateProduct}
            >
              <Plus className="h-4 w-4" strokeWidth={2.5} /> Nuevo Producto
            </button>
          </div>
        </div>

        {/* Filter Tabs & Search */}
        <div className="mb-4 flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1 bg-paper p-1 rounded-brand border border-line min-w-0 max-w-full overflow-x-auto">
            <button
              onClick={() => setSelectedCat('All')}
              className={cn(
                'px-2.5 py-1 text-[11px] font-bold rounded-[6px] transition-colors cursor-pointer shrink-0',
                selectedCat === 'All'
                  ? 'bg-brand text-white shadow-2xs'
                  : 'text-ink-s hover:bg-cream hover:text-ink',
              )}
            >
              Todos ({products.length})
            </button>
            {categories.map((c) => {
              const cNameLower = c.name.trim().toLowerCase()
              const cIdLower = c.id.trim().toLowerCase()
              const count = products.filter((p) => {
                const pCat = (p.category || '').trim().toLowerCase()
                return pCat === cNameLower || pCat === cIdLower
              }).length
              const isSelected = selectedCat.toLowerCase() === c.name.toLowerCase()

              return (
                <button
                  key={c.id}
                  onClick={() => setSelectedCat(c.name)}
                  className={cn(
                    'flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold rounded-[6px] transition-colors cursor-pointer shrink-0',
                    isSelected
                      ? 'bg-brand text-white shadow-2xs'
                      : 'text-ink-s hover:bg-cream hover:text-ink',
                  )}
                >
                  <span>{c.name}</span>
                  <span
                    className={cn(
                      'text-[9px] px-1 rounded-full',
                      isSelected ? 'bg-white/20 text-white' : 'bg-line text-ink-m',
                    )}
                  >
                    {count}
                  </span>
                </button>
              )
            })}
          </div>

          <div className="relative w-full lg:w-60 xl:w-72 shrink-0">
            <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-m" />
            <input
              type="text"
              placeholder="Buscar producto..."
              value={search}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              suppressHydrationWarning
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-brand border border-line bg-paper pl-8 pr-8 py-1.5 text-[12px] text-ink outline-none focus:border-brand"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-m hover:text-ink cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-brand border border-dashed border-line p-10 text-center bg-paper">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-cream text-ink-m mb-2">
              <Search className="h-5 w-5" />
            </div>
            <p className="text-[13px] font-bold text-ink">No se encontraron productos</p>
            <p className="text-[11px] text-ink-m mt-0.5 mb-4">
              {search
                ? 'Prueba modificando los términos de búsqueda o cambiando el filtro de categoría.'
                : 'Empieza agregando tu primer producto al menú digital.'}
            </p>
            <button className={btnPrimary} onClick={openCreateProduct}>
              <Plus className="h-4 w-4" strokeWidth={2.5} /> Crear Producto
            </button>
          </div>
        ) : (
          <div
            className={cn(
              'grid gap-2.5',
              panelMode
                ? 'grid-cols-1 xl:grid-cols-2'
                : 'grid-cols-1 md:grid-cols-2 2xl:grid-cols-3',
            )}
          >
            {filteredProducts.map((p) => {
              const style = getTagStyle(p.category)
              const isSelectedProduct = editingId === p.id && panelMode === 'product'
              const imgSrc = p.image || getDefaultImageFor(p.category)

              return (
                <div
                  key={p.id}
                  className={cn(
                    'group flex items-center gap-2.5 rounded-brand border bg-paper p-2.5 sm:p-3 transition-all min-w-0 overflow-hidden',
                    isSelectedProduct && 'border-brand ring-2 ring-brand/30 shadow-sm',
                    !p.active ? 'opacity-55 border-line' : 'border-line hover:border-line-s shadow-xs',
                  )}
                >
                  <div className="relative flex h-12 w-12 sm:h-14 sm:w-14 flex-shrink-0 items-center justify-center rounded-lg border border-line bg-cream overflow-hidden shadow-2xs">
                    <img
                      src={imgSrc}
                      alt={p.name}
                      onError={(e) => {
                        ; (e.target as HTMLImageElement).src = '/images/products/placeholder-food.jpg'
                      }}
                      className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>

                  <div className="min-w-0 flex-1 overflow-hidden">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[12px] sm:text-[13px] font-bold text-ink truncate max-w-full">
                        {p.name}
                      </span>
                      <span
                        className={cn(
                          'rounded px-1.5 py-0.2 text-[9px] font-bold shrink-0 border',
                          style.bg,
                          style.text,
                          style.border,
                        )}
                      >
                        {p.category}
                      </span>
                      {p.isBurger && (
                        <span className="inline-flex items-center gap-1 rounded bg-[#fff3e0] px-1.5 py-0.2 text-[9px] font-bold text-[#8a4500] border border-[#ffcc80]/50 shrink-0">
                          <Flame className="h-2.5 w-2.5" /> Hamburguesa (Cupo)
                        </span>
                      )}
                      {p.includesDip && (
                        <span className="inline-flex items-center gap-1 rounded bg-warn-bg px-1.5 py-0.2 text-[9px] font-bold text-warn border border-warn-b shrink-0">
                          <UtensilsCrossed className="h-2.5 w-2.5" /> Dip incluido
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 truncate text-[10px] sm:text-[11px] text-ink-m">{p.description}</div>
                    <div className="mt-0.5 text-[11px] sm:text-[12px] font-bold text-ink-s">{formatPrice(p.price)}</div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      aria-label="Editar producto"
                      title="Editar producto"
                      className={cn(
                        iconBtn,
                        isSelectedProduct && 'border-brand bg-brand-light text-brand',
                      )}
                      onClick={() => startEdit(p)}
                    >
                      <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
                    </button>

                    <button
                      aria-label="Eliminar producto"
                      title="Eliminar producto"
                      className={cn(iconBtn, 'hover:border-danger-b hover:bg-danger-bg hover:text-danger')}
                      onClick={() => handleDeleteProduct(p.id, p.name)}
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
                    </button>

                    <button
                      role="switch"
                      aria-checked={p.active}
                      aria-label={`${p.active ? 'Desactivar' : 'Activar'} ${p.name}`}
                      title={p.active ? 'Disponible en menú' : 'Desactivado (agotado)'}
                      onClick={() => toggleProductActive(p.id)}
                      className={cn(
                        'relative h-[18px] w-[32px] flex-shrink-0 rounded-full transition-colors cursor-pointer',
                        p.active ? 'bg-ok' : 'bg-line-s',
                      )}
                    >
                      <span
                        className={cn(
                          'absolute top-0.5 h-[14px] w-[14px] rounded-full bg-white transition-all shadow-xs',
                          p.active ? 'right-0.5' : 'right-[16px]',
                        )}
                      />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Backdrop with blur for background */}
      {panelMode && (
        <div
          className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[3px] transition-opacity animate-in fade-in duration-200"
          onClick={closePanel}
          aria-label="Cerrar panel de catálogo"
        />
      )}

      {/* Right Side Panel */}
      <div
        className={cn(
          'fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-[400px] sm:max-w-[440px] flex-col border-l border-line bg-paper shadow-2xl transition-transform duration-200 ease-out',
          panelMode ? 'translate-x-0' : 'translate-x-full pointer-events-none',
        )}
      >
        {panelMode === 'product' && (
          <div className="flex h-full flex-col min-w-[340px]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line bg-cream px-4 py-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-brand bg-brand/10 text-brand font-bold text-[14px] shrink-0 overflow-hidden border border-line">
                  {image ? (
                    <img
                      src={image}
                      alt="Miniatura"
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        ; (e.target as HTMLImageElement).src = '/images/products/placeholder-food.jpg'
                      }}
                    />
                  ) : (
                    <Package className="h-4 w-4 text-brand" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-[14px] font-bold text-ink truncate">
                    {editingId ? 'Editar Producto' : 'Nuevo Producto'}
                  </h3>
                  <p className="text-[10px] text-ink-m truncate">
                    {editingId
                      ? 'Modifica los datos y foto del producto'
                      : 'Agrega un nuevo ítem a la carta digital'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closePanel}
                aria-label="Cerrar"
                className="rounded-md p-1.5 text-ink-m hover:bg-cream-dd hover:text-ink cursor-pointer transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
              {formError && (
                <div className="rounded-brand border border-danger-b bg-danger-bg p-2.5 text-[11px] font-semibold text-danger">
                  {formError}
                </div>
              )}

              <div>
                <label className={fieldLabel} htmlFor="pname">
                  Nombre del producto *
                </label>
                <input
                  id="pname"
                  className={input}
                  placeholder="Ej. Doble Cheddar Bacon"
                  value={name}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  suppressHydrationWarning
                  onChange={(e) => {
                    setName(e.target.value)
                    if (formError) setFormError(null)
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={fieldLabel} htmlFor="pprice">
                    Precio ($ ARS) *
                  </label>
                  <input
                    id="pprice"
                    type="number"
                    className={input}
                    placeholder="Ej. 4500"
                    value={price}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    suppressHydrationWarning
                    onChange={(e) => {
                      setPrice(e.target.value)
                      if (formError) setFormError(null)
                    }}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className={fieldLabel} htmlFor="pcat">
                      Categoría *
                    </label>
                    <button
                      type="button"
                      onClick={openCategoryPanel}
                      className="text-[9px] text-brand font-bold hover:underline"
                    >
                      + Gestionar
                    </button>
                  </div>
                  <select
                    id="pcat"
                    className={input}
                    value={effectiveCategory}
                    suppressHydrationWarning
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name} {c.isDip ? '(Dip / Salsa)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={fieldLabel} htmlFor="pdesc">
                  Descripción / Ingredientes
                </label>
                <textarea
                  id="pdesc"
                  rows={2}
                  className={cn(input, 'resize-none')}
                  placeholder="Ej. Doble medallón 120g, cheddar, panceta crocante"
                  value={description}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  suppressHydrationWarning
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div>
                <label className={fieldLabel}>
                  Imagen del producto
                </label>
                <ImagePicker
                  value={image}
                  onChange={setImage}
                  fallbackCategory={effectiveCategory}
                />
              </div>

              <div className="space-y-2">
                <div className="rounded-brand border border-line-s bg-cream p-2.5">
                  <label htmlFor="pIsBurger" className="flex items-start gap-2 cursor-pointer select-none">
                    <input
                      id="pIsBurger"
                      type="checkbox"
                      checked={isBurger}
                      onChange={(e) => setIsBurger(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-line text-brand accent-brand cursor-pointer"
                    />
                    <div>
                      <span className="text-[11px] font-bold text-ink block flex items-center gap-1">
                        <Flame className="h-3 w-3 text-brand" /> ¿Es hamburguesa? (Consume cupo de cocina)
                      </span>
                      <span className="text-[10px] text-ink-m block mt-0.5 leading-tight">
                        Los pedidos con este producto consumirán cupo de producción y permitirán personalizar medallones y aclaraciones.
                      </span>
                    </div>
                  </label>
                </div>

                <div className="rounded-brand border border-line-s bg-cream p-2.5">
                  <label htmlFor="pIncludesDip" className="flex items-start gap-2 cursor-pointer select-none">
                    <input
                      id="pIncludesDip"
                      type="checkbox"
                      checked={includesDip}
                      onChange={(e) => setIncludesDip(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-line text-brand accent-brand cursor-pointer"
                    />
                    <div>
                      <span className="text-[11px] font-bold text-ink block">
                        Incluye elección de salsa / dip sin cargo
                      </span>
                      <span className="text-[10px] text-ink-m block mt-0.5 leading-tight">
                        Al crear un pedido con este producto, el sistema solicitará seleccionar la salsa elegida por el cliente.
                      </span>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 border-t border-line bg-cream px-4 py-3 shrink-0">
              <button type="button" className={btnGhost} onClick={closePanel}>
                Cancelar
              </button>
              <button type="button" className={btnPrimary} onClick={handleSaveProduct}>
                {editingId ? 'Guardar Cambios' : 'Agregar al Catálogo'}
              </button>
            </div>
          </div>
        )}

        {panelMode === 'categories' && (
          <div className="flex h-full flex-col min-w-[340px]">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line bg-cream px-4 py-3 shrink-0">
              <div className="flex items-center gap-2">
                <Tags className="h-4 w-4 text-brand" />
                <div>
                  <h3 className="text-[14px] font-bold text-ink">Gestión de Categorías</h3>
                  <p className="text-[10px] text-ink-m">{categories.length} categorías configuradas</p>
                </div>
              </div>
              <button
                type="button"
                onClick={closePanel}
                aria-label="Cerrar"
                className="rounded-md p-1.5 text-ink-m hover:bg-cream-dd hover:text-ink cursor-pointer transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Category List */}
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-ink-m mb-2">
                  Categorías actuales
                </div>
                <div className="space-y-1.5">
                  {categories.map((c) => {
                    const cNameLower = c.name.trim().toLowerCase()
                    const cIdLower = c.id.trim().toLowerCase()
                    const count = products.filter((p) => {
                      const pCat = (p.category || '').trim().toLowerCase()
                      return pCat === cNameLower || pCat === cIdLower
                    }).length
                    const style = getTagStyle(c.name)

                    return (
                      <div
                        key={c.id}
                        className={cn(
                          'flex items-center justify-between rounded-brand border p-2 transition-all',
                          editingCatId === c.id
                            ? 'border-brand bg-brand-light/40 ring-1 ring-brand'
                            : 'border-line bg-paper',
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={cn(
                              'rounded px-1.5 py-0.2 text-[9px] font-bold border shrink-0',
                              style.bg,
                              style.text,
                              style.border,
                            )}
                          >
                            {c.name}
                          </span>

                          <div className="flex items-center gap-1 text-[10px] text-ink-m truncate">
                            <span className="truncate">· {count} prod.</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5">
                          <button
                            title="Editar categoría"
                            onClick={() => startEditCategory(c)}
                            className="rounded p-1 text-ink-s hover:bg-cream hover:text-brand cursor-pointer"
                          >
                            <Pencil className="h-3 w-3" />
                          </button>
                          <button
                            title="Eliminar categoría"
                            onClick={() => handleDeleteCategory(c)}
                            className="rounded p-1 text-ink-s hover:bg-danger-bg hover:text-danger cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Add / Edit Category Form */}
              <div className="rounded-brand border border-line bg-cream p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-ink">
                    {editingCatId ? (
                      <>
                        <Pencil className="h-3 w-3 text-brand" /> Modificar Categoría
                      </>
                    ) : (
                      <>
                        Nueva Categoría
                      </>
                    )}
                  </span>
                  {editingCatId && (
                    <button
                      onClick={resetCatForm}
                      className="text-[9px] font-bold text-brand hover:underline"
                    >
                      Cancelar
                    </button>
                  )}
                </div>

                {catError && (
                  <div className="mb-2 rounded bg-danger-bg border border-danger-b p-2 text-[10px] font-bold text-danger">
                    {catError}
                  </div>
                )}

                <div className="space-y-2">
                  <div>
                    <label className={fieldLabel} htmlFor="catNameInput">
                      Nombre *
                    </label>
                    <input
                      id="catNameInput"
                      className={input}
                      placeholder="Ej. Postres, Cafetería, Cervezas"
                      value={catName}
                      autoComplete="off"
                      autoCorrect="off"
                      spellCheck={false}
                      suppressHydrationWarning
                      onChange={(e) => {
                        setCatName(e.target.value)
                        if (catError) setCatError(null)
                      }}
                    />
                  </div>

                  <div>
                    <label className={fieldLabel}>Color del distintivo</label>
                    <div className="flex items-center gap-1.5">
                      {availableColors.map((color) => {
                        const isSelected = catColor === color.id
                        return (
                          <button
                            key={color.id}
                            type="button"
                            onClick={() => setCatColor(color.id)}
                            className={cn(
                              'flex h-5 w-5 items-center justify-center rounded-full transition-all cursor-pointer',
                              color.bg,
                              isSelected ? 'ring-2 ring-offset-1 ring-brand scale-110' : 'opacity-80 hover:opacity-100',
                            )}
                            title={color.label}
                          >
                            {isSelected && <Check className="h-3 w-3 text-white stroke-[3]" />}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center gap-2">
                      <input
                        id="catIsDip"
                        type="checkbox"
                        checked={catIsDip}
                        onChange={(e) => setCatIsDip(e.target.checked)}
                        className="h-3.5 w-3.5 rounded border-line text-brand accent-brand cursor-pointer"
                      />
                      <label htmlFor="catIsDip" className="text-[11px] font-medium text-ink cursor-pointer select-none">
                        Es categoría de <strong>Dips / Salsas</strong> (para selección gratuita en combos)
                      </label>
                    </div>
                  </div>

                  <div className="pt-1.5">
                    <button
                      onClick={handleSaveCategory}
                      className="w-full inline-flex items-center justify-center gap-1 rounded-brand bg-brand px-3 py-1.5 text-[11px] font-bold text-white shadow-2xs hover:bg-brand-dark cursor-pointer transition-all active:scale-[0.99]"
                    >
                      <Check className="h-3 w-3" />
                      {editingCatId ? 'Guardar Cambios' : 'Crear Categoría'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end border-t border-line bg-cream px-4 py-2.5 shrink-0">
              <button
                onClick={closePanel}
                className="rounded-brand border border-line-s bg-paper px-3 py-1.5 text-[11px] font-semibold text-ink-s hover:bg-cream-dd cursor-pointer"
              >
                Cerrar panel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
