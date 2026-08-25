'use client'

import React, { createContext, useContext, useEffect, useState, useMemo } from 'react'
import {
  initialCatalog,
  initialWindows,
  initialCategories,
  formatPrice,
  type BoardOrder,
  type BoardBlock,
  type CatalogProduct,
  type CategoryConfig,
  type WindowConfig,
  type TimeWindow,
  type OrderStatus,
  type CartItem,
  statusMeta,
} from './data'

export type Tab = 'estadisticas' | 'pedido' | 'pedidos' | 'horarios' | 'carta'

export type Toast = {
  id: string
  message: string
  type?: 'success' | 'info' | 'error'
}

type AppContextType = {
  activeTab: Tab
  setActiveTab: (tab: Tab) => void
  orders: BoardOrder[]
  products: CatalogProduct[]
  categories: CategoryConfig[]
  windows: WindowConfig[]
  selectedWindowForNewOrder: string | null
  setSelectedWindowForNewOrder: (time: string | null) => void
  toast: Toast | null
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void
  dismissToast: () => void

  // Order actions
  createOrder: (data: {
    name: string
    phone?: string
    time: string
    items: CartItem[]
    note?: string
  }) => BoardOrder
  updateOrderStatus: (id: string, status?: OrderStatus) => void
  updateOrder: (id: string, updates: Partial<BoardOrder>) => void
  deleteOrder: (id: string) => void

  // Product actions
  addProduct: (product: Omit<CatalogProduct, 'id'>) => void
  updateProduct: (id: string, product: Partial<CatalogProduct>) => void
  toggleProductActive: (id: string) => void
  deleteProduct: (id: string) => void

  // Category actions
  addCategory: (cat: Omit<CategoryConfig, 'id'>) => void
  updateCategory: (id: string, cat: Partial<CategoryConfig>) => void
  deleteCategory: (id: string) => boolean

  // Window actions
  addWindow: (window: Omit<WindowConfig, 'id'>) => void
  updateWindow: (id: string, window: Partial<WindowConfig>) => void
  toggleWindowActive: (id: string) => boolean
  deleteWindow: (id: string) => void

  // Order editing flow in NewOrderScreen
  editingOrderId: string | null
  setEditingOrderId: (id: string | null) => void
  startEditingOrder: (order: BoardOrder) => void
  cancelEditingOrder: () => void

  // Computed data
  boardBlocks: BoardBlock[]
  availableWindows: TimeWindow[]
  nextStatusMap: Record<OrderStatus, OrderStatus>
}

const STORAGE_KEYS = {
  ORDERS: 'perez_orders_v1',
  PRODUCTS: 'perez_products_v1',
  CATEGORIES: 'perez_categories_v1',
  WINDOWS: 'perez_windows_v1',
}

const initialOrdersList: BoardOrder[] = [
  {
    id: 'o040',
    num: '#040',
    name: 'Diego Suárez',
    phone: '+5491145678901',
    time: '20:00',
    status: 'entre',
    detail: '1× BBQ · 1× Agua 1.5L',
    total: '$6.600',
    totalAmount: 6600,
    burgerCount: 1,
  },
  {
    id: 'o039',
    num: '#039',
    name: 'Romi Peralta',
    phone: '+5491133334444',
    time: '20:00',
    status: 'entre',
    detail: '3× Criolla · Papas · Alioli',
    total: '$14.800',
    totalAmount: 14800,
    burgerCount: 3,
  },
  {
    id: 'o041',
    num: '#041',
    name: 'Ana Torres',
    phone: '+5491155556666',
    time: '20:00',
    status: 'listo',
    detail: '2× Cheeseburguer · 2× Miller 330ml',
    total: '$12.600',
    totalAmount: 12600,
    burgerCount: 2,
  },
  {
    id: 'o042',
    num: '#042',
    name: 'Caro F.',
    phone: '+5491166667777',
    time: '20:00',
    status: 'listo',
    detail: '1× Criolla · Papas · Heineken',
    total: '$8.700',
    totalAmount: 8700,
    burgerCount: 1,
  },
  {
    id: 'o045',
    num: '#045',
    name: 'Lucas Pérez',
    phone: '+5491177778888',
    time: '20:15',
    status: 'prep',
    detail: '3× Cheeseburguer · Papas fritas',
    note: 'Bien cocida, sin sal',
    total: '$14.800',
    totalAmount: 14800,
    burgerCount: 3,
  },
  {
    id: 'o046',
    num: '#046',
    name: 'Vale Méndez',
    phone: '+5491188889999',
    time: '20:15',
    status: 'prep',
    detail: '2× Cheesebacon · Aros · Dip cheddar',
    total: '$13.200',
    totalAmount: 13200,
    burgerCount: 2,
  },
  {
    id: 'o047',
    num: '#047',
    name: 'Martín García',
    phone: '+5491199990000',
    time: '20:15',
    status: 'pend',
    detail: '2× Cheeseburguer · Boniatos + dip alioli · Gaseosa 1.5L',
    note: 'Sin cebolla',
    total: '$13.000',
    totalAmount: 13000,
    burgerCount: 2,
  },
  {
    id: 'o048',
    num: '#048',
    name: 'Sofi Ramírez',
    phone: '+5491112345678',
    time: '20:15',
    status: 'pend',
    detail: '1× Criolla · 2× Heineken 330ml',
    total: '$8.600',
    totalAmount: 8600,
    burgerCount: 1,
  },
  {
    id: 'o049',
    num: '#049',
    name: 'Fede López',
    phone: '+5491123456789',
    time: '20:30',
    status: 'pend',
    detail: '4× De la semana · Nuggets + dip barbacoa',
    total: '$22.400',
    totalAmount: 22400,
    burgerCount: 4,
  },
  {
    id: 'o050',
    num: '#050',
    name: 'Caro Ibáñez',
    phone: '+5491134567890',
    time: '20:30',
    status: 'pend',
    detail: '1× Cheesebacon · Extra carne · Agua',
    note: 'Sin mostaza',
    total: '$8.200',
    totalAmount: 8200,
    burgerCount: 1,
  },
]

const nextStatusMap: Record<OrderStatus, OrderStatus> = {
  pend: 'prep',
  prep: 'listo',
  listo: 'entre',
  entre: 'entre',
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<Tab>('pedido')
  const [selectedWindowForNewOrder, setSelectedWindowForNewOrder] = useState<string | null>(null)
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)

  const startEditingOrder = (order: BoardOrder) => {
    setEditingOrderId(order.id)
    setActiveTab('pedido')
  }

  const cancelEditingOrder = () => {
    setEditingOrderId(null)
    setActiveTab('pedidos')
  }

  // Initialize state with defaults identically on server and client to avoid SSR hydration mismatch
  const [orders, setOrders] = useState<BoardOrder[]>(initialOrdersList)
  const [products, setProducts] = useState<CatalogProduct[]>(initialCatalog)
  const [categories, setCategories] = useState<CategoryConfig[]>(initialCategories)
  const [windows, setWindows] = useState<WindowConfig[]>(initialWindows)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load persisted data from localStorage after initial hydration
  useEffect(() => {
    try {
      const savedOrders = localStorage.getItem(STORAGE_KEYS.ORDERS)
      if (savedOrders) {
        setOrders(JSON.parse(savedOrders))
      }
      const savedProducts = localStorage.getItem(STORAGE_KEYS.PRODUCTS)
      if (savedProducts) {
        const parsed = JSON.parse(savedProducts) as any[]
        const sanitized = parsed.map((p) => {
          const matched = initialCatalog.find(
            (init) => init.id === p.id || init.name.toLowerCase() === (p.name || '').toLowerCase(),
          )
          const isBurgerVal =
            p.isBurger !== undefined
              ? Boolean(p.isBurger)
              : matched?.isBurger !== undefined
                ? Boolean(matched.isBurger)
                : false
          return {
            ...p,
            isBurger: isBurgerVal,
            image: p.image || matched?.image || '/images/products/placeholder-food.jpg',
          }
        })
        setProducts(sanitized)
      }
      const savedCategories = localStorage.getItem(STORAGE_KEYS.CATEGORIES)
      if (savedCategories) {
        const parsed = JSON.parse(savedCategories) as CategoryConfig[]
        const sanitized = parsed.map((c) => ({
          ...c,
          isDip: Boolean(c.isDip),
        }))
        setCategories(sanitized)
      }
      const savedWindows = localStorage.getItem(STORAGE_KEYS.WINDOWS)
      if (savedWindows) {
        setWindows(JSON.parse(savedWindows))
      }
    } catch (e) {
      console.error('Error loading from localStorage', e)
    } finally {
      setIsLoaded(true)
    }
  }, [])

  // Persist changes to localStorage only after initial load completes
  useEffect(() => {
    if (!isLoaded) return
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders))
    } catch (e) {
      console.error('Error saving orders', e)
    }
  }, [orders, isLoaded])

  useEffect(() => {
    if (!isLoaded) return
    try {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products))
    } catch (e) {
      console.error('Error saving products', e)
    }
  }, [products, isLoaded])

  useEffect(() => {
    if (!isLoaded) return
    try {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories))
    } catch (e) {
      console.error('Error saving categories', e)
    }
  }, [categories, isLoaded])

  useEffect(() => {
    if (!isLoaded) return
    try {
      localStorage.setItem(STORAGE_KEYS.WINDOWS, JSON.stringify(windows))
    } catch (e) {
      console.error('Error saving windows', e)
    }
  }, [windows, isLoaded])

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now().toString()
    setToast({ id, message, type })
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev))
    }, 4000)
  }

  const dismissToast = () => setToast(null)

  // Order CRUD
  const createOrder = ({
    name,
    phone,
    time,
    items,
    note,
  }: {
    name: string
    phone?: string
    time: string
    items: CartItem[]
    note?: string
  }): BoardOrder => {
    // Generate next sequential number
    const maxNum = orders.reduce((max, o) => {
      const match = o.num.replace('#', '')
      const n = parseInt(match, 10)
      return !isNaN(n) && n > max ? n : max
    }, 50)

    const nextNum = `#${String(maxNum + 1).padStart(3, '0')}`

    // Calculate burger count
    let burgerCount = 0
    const detailParts: string[] = []
    let totalAmt = 0

    items.forEach((item) => {
      totalAmt += item.price * item.qty
      const matchedProd = products.find(
        (p) =>
          p.id === item.id ||
          p.id === item.baseId ||
          p.id === item.id.replace('prod-', '') ||
          p.name.toLowerCase() === item.name.toLowerCase(),
      )
      const isBurgerItem = matchedProd
        ? Boolean(matchedProd.isBurger)
        : item.id.startsWith('burger-') || item.patties !== undefined
      if (isBurgerItem) {
        burgerCount += item.qty
      }
      detailParts.push(`${item.qty > 1 ? `${item.qty}× ` : ''}${item.name}`)
    })

    const newOrder: BoardOrder = {
      id: `o${Date.now()}`,
      num: nextNum,
      name: name.trim(),
      phone: phone?.trim() || undefined,
      time,
      status: 'pend',
      detail: detailParts.join(' · ') || 'Sin detalle',
      items: items.map((i) => ({ ...i })),
      note: note?.trim() || undefined,
      total: formatPrice(totalAmt),
      totalAmount: totalAmt,
      burgerCount: Math.max(burgerCount, 1),
      createdAt: new Date().toISOString(),
    }

    setOrders((prev) => [newOrder, ...prev])
    showToast(`Pedido ${nextNum} creado para las ${time}`, 'success')
    return newOrder
  }

  const updateOrderStatus = (id: string, status?: OrderStatus) => {
    const order = orders.find((o) => o.id === id)
    if (!order) return
    const next = status ?? nextStatusMap[order.status]

    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status: next } : o)),
    )
    showToast(`Pedido ${order.num} → ${statusMeta[next].label}`, 'info')
  }

  const updateOrder = (id: string, updates: Partial<BoardOrder>) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o
        return { ...o, ...updates }
      }),
    )
    showToast('Pedido actualizado correctamente', 'info')
  }

  const deleteOrder = (id: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== id))
    showToast('Pedido cancelado / eliminado', 'info')
  }

  // Product CRUD
  const addProduct = (prod: Omit<CatalogProduct, 'id'>) => {
    const newProduct: CatalogProduct = {
      ...prod,
      id: `p${Date.now()}`,
    }
    setProducts((prev) => [...prev, newProduct])
    showToast(`Producto "${prod.name}" agregado al catálogo`, 'success')
  }

  const updateProduct = (id: string, prod: Partial<CatalogProduct>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...prod } : p)))
    showToast('Producto modificado con éxito', 'info')
  }

  const toggleProductActive = (id: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p
        const nextActive = !p.active
        return { ...p, active: nextActive }
      }),
    )
  }

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id))
    showToast('Producto eliminado del catálogo', 'info')
  }

  // Category CRUD
  const addCategory = (cat: Omit<CategoryConfig, 'id'>) => {
    const newCat: CategoryConfig = {
      ...cat,
      id: `cat-${Date.now()}`,
    }
    setCategories((prev) => [...prev, newCat])
    showToast(`Categoría "${cat.name}" creada con éxito`, 'success')
  }

  const updateCategory = (id: string, cat: Partial<CategoryConfig>) => {
    const oldCat = categories.find((c) => c.id === id)
    setCategories((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
            ...c,
            ...cat,
            isBurger: cat.isBurger !== undefined ? Boolean(cat.isBurger) : Boolean(c.isBurger),
            isDip: cat.isDip !== undefined ? Boolean(cat.isDip) : Boolean(c.isDip),
          }
          : c,
      ),
    )
    // If category name changed, synchronize all existing products with the previous category name
    if (oldCat && cat.name && oldCat.name.trim().toLowerCase() !== cat.name.trim().toLowerCase()) {
      setProducts((prev) =>
        prev.map((p) =>
          (p.category || '').trim().toLowerCase() === oldCat.name.trim().toLowerCase() ||
            p.category === oldCat.id
            ? { ...p, category: cat.name!.trim() }
            : p,
        ),
      )
    }
    showToast('Categoría actualizada', 'info')
  }

  const deleteCategory = (id: string): boolean => {
    const catToDelete = categories.find((c) => c.id === id)
    if (!catToDelete) return false

    // Validation: prevent deletion if products exist in this category
    const productsInCat = products.filter(
      (p) => p.category.toLowerCase() === catToDelete.name.toLowerCase(),
    )
    if (productsInCat.length > 0) {
      showToast(
        `No se puede eliminar "${catToDelete.name}": tiene ${productsInCat.length} producto(s) asignado(s). Muévelos o reasígnalos primero.`,
        'error',
      )
      return false
    }

    setCategories((prev) => prev.filter((c) => c.id !== id))
    showToast(`Categoría "${catToDelete.name}" eliminada`, 'info')
    return true
  }

  // Window CRUD
  const addWindow = (win: Omit<WindowConfig, 'id'>) => {
    const windowTime = win.time || win.start || '20:00'
    const newWindow: WindowConfig = {
      ...win,
      time: windowTime,
      id: `c${Date.now()}`,
      active: win.active !== undefined ? win.active : true,
    }
    setWindows((prev) =>
      [...prev, newWindow].sort((a, b) =>
        (a.time || a.start || '').localeCompare(b.time || b.start || ''),
      ),
    )
    showToast(`Horario ${windowTime} agregado`, 'success')
  }

  const updateWindow = (id: string, win: Partial<WindowConfig>) => {
    setWindows((prev) =>
      prev
        .map((w) => {
          if (w.id !== id) return w
          const updatedTime = win.time || win.start || w.time || w.start || ''
          return { ...w, ...win, time: updatedTime }
        })
        .sort((a, b) =>
          (a.time || a.start || '').localeCompare(b.time || b.start || ''),
        ),
    )
    showToast('Horario actualizado', 'info')
  }

  const toggleWindowActive = (id: string): boolean => {
    const target = windows.find((w) => w.id === id)
    if (!target) return false

    const isActive = target.active !== false
    const windowTime = target.time || target.start || ''

    // Validation: cannot deactivate if there are assigned orders
    if (isActive) {
      const ordersInWindow = orders.filter((o) => o.time === windowTime)
      if (ordersInWindow.length > 0) {
        showToast(
          `No se puede desactivar el horario ${windowTime}: tiene ${ordersInWindow.length} pedido(s) asignado(s). Reasígnalos o finalízalos primero.`,
          'error',
        )
        return false
      }
    }

    setWindows((prev) =>
      prev.map((w) => (w.id === id ? { ...w, active: !isActive } : w)),
    )
    showToast(
      `Horario ${windowTime} ${!isActive ? 'activado' : 'desactivado'}`,
      'info',
    )
    return true
  }

  const deleteWindow = (id: string) => {
    setWindows((prev) => prev.filter((w) => w.id !== id))
    showToast('Horario eliminado', 'info')
  }

  // Dynamic calculations:
  // Calculate BoardBlocks based on configured windows and current orders
  const boardBlocks: BoardBlock[] = useMemo(() => {
    return windows
      .filter((w) => {
        const windowTime = w.time || w.start || ''
        return w.active !== false || orders.some((o) => o.time === windowTime)
      })
      .map((w) => {
        const windowTime = w.time || w.start || ''
        const windowOrders = orders.filter((o) => o.time === windowTime)
        const burgersInWindow = windowOrders.reduce(
          (sum, o) => sum + (o.burgerCount ?? 1),
          0,
        )
        const capacity = w.capacity || 20
        const fillPercentage = Math.min(100, Math.round((burgersInWindow / capacity) * 100))

        const available = Math.max(0, capacity - burgersInWindow)
        const ratio = burgersInWindow / capacity

        let status: BoardBlock['status'] = 'disponible'
        let tone: BoardBlock['tone'] = 'p-ok'
        let fillColor = '#16a34a'
        let label = `Disponible · ${available} disp.`

        if (available <= 0 || ratio >= 1) {
          status = 'llena'
          tone = 'p-full'
          fillColor = '#dc2626'
          label = 'Lleno · 0 disp.'
        } else if (ratio >= 0.75) {
          status = 'casi-llena'
          tone = 'p-orange'
          fillColor = '#f97316'
          label = `Casi lleno · ${available} disp.`
        } else if (ratio >= 0.4) {
          status = 'moderado'
          tone = 'p-warn'
          fillColor = '#ca8a04'
          label = `Moderado · ${available} disp.`
        } else {
          status = 'disponible'
          tone = 'p-ok'
          fillColor = '#16a34a'
          label = `Disponible · ${available} disp.`
        }

        return {
          time: windowTime,
          label,
          tone,
          status,
          fill: fillPercentage,
          fillColor,
          orders: windowOrders,
          capacity,
          burgersCount: burgersInWindow,
          free: available,
        }
      })
  }, [windows, orders])

  // Calculate available time windows for NewOrderScreen
  const availableWindows: TimeWindow[] = useMemo(() => {
    return windows
      .filter((w) => w.active !== false)
      .map((w) => {
        const windowTime = w.time || w.start || ''
        const windowOrders = orders.filter((o) => o.time === windowTime)
        const burgersInWindow = windowOrders.reduce(
          (sum, o) => sum + (o.burgerCount ?? 1),
          0,
        )
        const available = Math.max(0, w.capacity - burgersInWindow)
        return {
          id: w.id,
          time: windowTime,
          available,
          full: available <= 0,
        }
      })
  }, [windows, orders])

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        orders,
        products,
        categories,
        windows,
        selectedWindowForNewOrder,
        setSelectedWindowForNewOrder,
        toast,
        showToast,
        dismissToast,
        createOrder,
        updateOrderStatus,
        updateOrder,
        deleteOrder,
        addProduct,
        updateProduct,
        toggleProductActive,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        addWindow,
        updateWindow,
        toggleWindowActive,
        deleteWindow,
        editingOrderId,
        setEditingOrderId,
        startEditingOrder,
        cancelEditingOrder,
        boardBlocks,
        availableWindows,
        nextStatusMap,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider')
  }
  return ctx
}
