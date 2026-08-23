'use client'

import { useState } from 'react'
import { Sidebar } from '@/components/sidebar'
import { Topbar } from '@/components/topbar'
import { AdminDashboardScreen } from '@/components/screens/admin-dashboard'
import { NewOrderScreen } from '@/components/screens/new-order'
import { BoardScreen } from '@/components/screens/board'
import { WindowsScreen } from '@/components/screens/windows'
import { CatalogScreen } from '@/components/screens/catalog'
import { AppProvider, useApp, type Tab } from '@/lib/store'
import { ToastContainer } from '@/components/toast'

const titles: Record<Tab, string> = {
  dashboard: 'Dashboard del Turno',
  pedido: 'Nuevo pedido',
  tablero: 'Tablero de Comandas',
  horarios: 'Ventanas Horarias',
  catalogo: 'Catálogo de Productos',
}

function MainLayout() {
  const { activeTab, setActiveTab } = useApp()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const select = (t: Tab) => {
    setActiveTab(t)
    setSidebarOpen(false)
  }

  return (
    <div className="relative flex h-dvh overflow-hidden bg-background">
      <Sidebar
        active={activeTab}
        onSelect={select}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar
          title={titles[activeTab]}
          onMenu={() => setSidebarOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-5">
          {activeTab === 'dashboard' && <AdminDashboardScreen />}
          {activeTab === 'pedido' && <NewOrderScreen />}
          {activeTab === 'tablero' && <BoardScreen />}
          {activeTab === 'horarios' && <WindowsScreen />}
          {activeTab === 'catalogo' && <CatalogScreen />}
        </main>
      </div>

      <ToastContainer />
    </div>
  )
}

export default function Page() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  )
}
