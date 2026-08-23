export type OrderStatus = 'pend' | 'prep' | 'listo' | 'entre'

export type CartItem = {
  id: string
  name: string
  price: number
  qty: number
  patties?: number
  baseId?: string
  selectedDip?: string
  comment?: string
}

export const EXTRA_PATTY_PRICE = 1800

export type Burger = { id: string; name: string; price: number }
export type Extra = { id: string; name: string; price: number }
export type Drink = { id: string; name: string; price: number }
export type Dip = { id: string; name: string }

export type TimeWindow = {
  id: string
  time: string
  available: number
  full?: boolean
}

export type WindowConfig = {
  id: string
  time: string
  capacity: number
  active?: boolean
  start?: string
  end?: string
}

export type CategoryConfig = {
  id: string
  name: string
  isBurger?: boolean
  isDip?: boolean
  color?: string
}

export const initialCategories: CategoryConfig[] = [
  { id: 'cat-burger', name: 'Burger', color: 'brand' },
  { id: 'cat-extra', name: 'Extra', color: 'success' },
  { id: 'cat-bebida', name: 'Bebida', color: 'info' },
  { id: 'cat-dips', name: 'Dips', isDip: true, color: 'warn' },
]

export type OrderItem = {
  id: string
  name: string
  price: number
  qty: number
  category?: string
  patties?: number
  baseId?: string
  comment?: string
}

export type BoardOrder = {
  id: string
  num: string
  name: string
  phone?: string
  time: string
  status: OrderStatus
  detail: string
  items?: OrderItem[]
  note?: string
  total: string
  totalAmount?: number
  burgerCount?: number
  createdAt?: string
}

export type WindowAvailabilityStatus = 'disponible' | 'moderado' | 'casi-llena' | 'llena'

export type BoardBlock = {
  time: string
  label: string
  tone: 'p-ok' | 'p-warn' | 'p-orange' | 'p-full' | 'p-muted'
  status: WindowAvailabilityStatus
  fill: number
  fillColor: string
  orders: BoardOrder[]
  capacity: number
  burgersCount: number
  free: number
}

export type CatalogProduct = {
  id: string
  image: string
  name: string
  category: string
  description: string
  price: number
  active: boolean
  isBurger?: boolean
  includesDip?: boolean
  emoji?: string
}

export const burgers: Burger[] = [
  { id: 'cheese', name: 'Cheeseburguer', price: 4200 },
  { id: 'bacon', name: 'Cheesebacon', price: 4600 },
  { id: 'criolla', name: 'Criolla', price: 4400 },
  { id: 'semana', name: 'De la semana', price: 4800 },
]

export const extras: Extra[] = [
  { id: 'papas', name: 'Papas fritas', price: 2200 },
  { id: 'boniatos', name: 'Boniatos + dip', price: 2800 },
  { id: 'nuggets', name: 'Nuggets + dip', price: 3200 },
  { id: 'aros', name: 'Aros de cebolla + dip', price: 2600 },
  { id: 'carne', name: 'Extra de carne', price: 1800 },
]

export const dips: Dip[] = [
  { id: 'alioli', name: 'Alioli' },
  { id: 'cheddar', name: 'Cheddar' },
  { id: 'barbacoa', name: 'Barbacoa' },
]

export const drinks: Drink[] = [
  { id: 'gas-lata', name: 'Gaseosa lata', price: 900 },
  { id: 'gas-15', name: 'Gaseosa 1.5L', price: 1800 },
  { id: 'agua', name: 'Agua 1.5L', price: 1200 },
  { id: 'miller', name: 'Miller 330ml', price: 2000 },
  { id: 'heineken', name: 'Heineken 330ml', price: 2100 },
  { id: 'budweiser', name: 'Budweiser 330ml', price: 1900 },
]

export const timeWindows: TimeWindow[] = [
  { id: 'w2000', time: '20:00', available: 0, full: true },
  { id: 'w2015', time: '20:15', available: 8 },
  { id: 'w2030', time: '20:30', available: 14 },
  { id: 'w2045', time: '20:45', available: 20 },
  { id: 'w2100', time: '21:00', available: 20 },
  { id: 'w2115', time: '21:15', available: 20 },
  { id: 'w2130', time: '21:30', available: 20 },
  { id: 'w2145', time: '21:45', available: 20 },
]

export const initialWindows: WindowConfig[] = [
  { id: 'c1', time: '19:45', capacity: 20, active: true },
  { id: 'c2', time: '20:00', capacity: 20, active: true },
  { id: 'c3', time: '20:15', capacity: 20, active: true },
  { id: 'c4', time: '20:30', capacity: 15, active: true },
  { id: 'c5', time: '20:45', capacity: 20, active: true },
]

export const statusMeta: Record<
  OrderStatus,
  {
    label: string
    dot: string
    next?: OrderStatus
    nextLabel?: string
    prev?: OrderStatus
    prevLabel?: string
  }
> = {
  pend: {
    label: 'Pendiente',
    dot: 'var(--border-s)',
    next: 'prep',
    nextLabel: 'Pasar a preparación →',
  },
  prep: {
    label: 'Preparación',
    dot: '#f59e0b',
    next: 'listo',
    nextLabel: 'Marcar como listo →',
    prev: 'pend',
    prevLabel: 'Volver a Pendiente',
  },
  listo: {
    label: 'Listo',
    dot: 'var(--blue)',
    next: 'entre',
    nextLabel: 'Marcar como entregado →',
    prev: 'prep',
    prevLabel: 'Volver a Preparación',
  },
  entre: {
    label: 'Entregado',
    dot: 'var(--ok)',
    prev: 'listo',
    prevLabel: 'Volver a Listo',
  },
}

export const initialBoard: BoardBlock[] = [
  {
    time: '20:00',
    label: 'Lleno · 0 disp.',
    tone: 'p-full',
    status: 'llena',
    fill: 100,
    fillColor: '#dc2626',
    free: 0,
    capacity: 20,
    burgersCount: 20,
    orders: [
      { id: 'o040', num: '#040', name: 'Diego Suárez', time: '20:00', status: 'entre', detail: '1× BBQ · 1× Agua 1.5L', total: '$6.600' },
      { id: 'o039', num: '#039', name: 'Romi Peralta', time: '20:00', status: 'entre', detail: '3× Criolla · Papas · Alioli', total: '$14.800' },
      { id: 'o041', num: '#041', name: 'Ana Torres', time: '20:00', status: 'listo', detail: '2× Cheeseburguer · 2× Miller 330ml', total: '$12.600' },
      { id: 'o042', num: '#042', name: 'Caro F.', time: '20:00', status: 'listo', detail: '1× Criolla · Papas · Heineken', total: '$8.700' },
    ],
  },
  {
    time: '20:15',
    label: 'Moderado · 12 disp.',
    tone: 'p-warn',
    status: 'moderado',
    fill: 40,
    fillColor: '#ca8a04',
    free: 12,
    capacity: 20,
    burgersCount: 8,
    orders: [
      { id: 'o045', num: '#045', name: 'Lucas Pérez', time: '20:15', status: 'prep', detail: '3× Cheeseburguer · Papas fritas', note: 'Bien cocida, sin sal', total: '$14.800' },
      { id: 'o046', num: '#046', name: 'Vale Méndez', time: '20:15', status: 'prep', detail: '2× Cheesebacon · Aros · Dip cheddar', total: '$13.200' },
      { id: 'o047', num: '#047', name: 'Martín García', time: '20:15', status: 'pend', detail: '2× Cheeseburguer · Boniatos + dip alioli · Gaseosa 1.5L', note: 'Sin cebolla', total: '$13.000' },
      { id: 'o048', num: '#048', name: 'Sofi Ramírez', time: '20:15', status: 'pend', detail: '1× Criolla · 2× Heineken 330ml', total: '$8.600' },
    ],
  },
  {
    time: '20:30',
    label: 'Disponible · 18 disp.',
    tone: 'p-ok',
    status: 'disponible',
    fill: 10,
    fillColor: '#16a34a',
    free: 18,
    capacity: 20,
    burgersCount: 2,
    orders: [
      { id: 'o049', num: '#049', name: 'Fede López', time: '20:30', status: 'pend', detail: '4× De la semana · Nuggets + dip barbacoa', total: '$22.400' },
      { id: 'o050', num: '#050', name: 'Caro Ibáñez', time: '20:30', status: 'pend', detail: '1× Cheesebacon · Extra carne · Agua', note: 'Sin mostaza', total: '$8.200' },
    ],
  },
  {
    time: '20:45',
    label: 'Disponible · 20 disp.',
    tone: 'p-ok',
    status: 'disponible',
    fill: 0,
    fillColor: '#16a34a',
    free: 20,
    capacity: 20,
    burgersCount: 0,
    orders: [],
  },
]

export const initialCatalog: CatalogProduct[] = [
  { id: 'p1', image: '/images/products/cheeseburger.jpg', name: 'Cheeseburguer', category: 'Burger', description: 'Carne, queso, lechuga, tomate', price: 4200, active: true, isBurger: true },
  { id: 'p2', image: '/images/products/cheesebacon.jpg', name: 'Cheesebacon', category: 'Burger', description: 'Doble carne, bacon, cheddar', price: 4600, active: true, isBurger: true },
  { id: 'p3', image: '/images/products/criolla.jpg', name: 'Criolla', category: 'Burger', description: 'Carne, chimichurri, provola', price: 4400, active: true, isBurger: true },
  { id: 'p4', image: '/images/products/burger-semana.jpg', name: 'De la semana', category: 'Burger', description: 'Varía cada semana', price: 4800, active: true, isBurger: true },
  { id: 'p5', image: '/images/products/papas-fritas.jpg', name: 'Papas fritas', category: 'Extra', description: 'Porción grande', price: 2200, active: true, isBurger: false },
  { id: 'p6', image: '/images/products/boniatos.jpg', name: 'Boniatos + dip', category: 'Extra', description: 'Con dip a elección sin cargo', price: 2800, active: true, isBurger: false, includesDip: true },
  { id: 'p12', image: '/images/products/nuggets.jpg', name: 'Nuggets + dip', category: 'Extra', description: '8 unidades con dip a elección sin cargo', price: 3200, active: true, isBurger: false, includesDip: true },
  { id: 'p7', image: '/images/products/heineken.jpg', name: 'Heineken 330ml', category: 'Bebida', description: 'Lata', price: 2100, active: true, isBurger: false },
  { id: 'p8', image: '/images/products/gaseosa.jpg', name: 'Gaseosa 1.5L', category: 'Bebida', description: 'Coca, Sprite, Fanta', price: 1800, active: true, isBurger: false },
  { id: 'p9', image: '/images/products/dip-alioli.jpg', name: 'Alioli', category: 'Dips', description: 'Mayonesa casera con ajo', price: 0, active: true, isBurger: false },
  { id: 'p10', image: '/images/products/dip-cheddar.jpg', name: 'Cheddar', category: 'Dips', description: 'Queso cheddar fundido', price: 0, active: true, isBurger: false },
  { id: 'p11', image: '/images/products/dip-barbacoa.jpg', name: 'Barbacoa', category: 'Dips', description: 'Salsa barbacoa ahumada', price: 0, active: true, isBurger: false },
]

export function formatPrice(n: number) {
  return '$' + (n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}
