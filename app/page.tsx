'use client'

import { Navbar } from '@/components/navbar'
import { AdminDashboardScreen } from '@/components/screens/admin-dashboard'
import { NewOrderScreen } from '@/components/screens/new-order'
import { BoardScreen } from '@/components/screens/board'
import { WindowsScreen } from '@/components/screens/windows'
import { CatalogScreen } from '@/components/screens/catalog'
import { AppProvider, useApp } from '@/lib/store'
import { ToastContainer } from '@/components/toast'

function MainLayout() {
  const { activeTab, setActiveTab } = useApp()

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-background">
      <Navbar active={activeTab} onSelect={setActiveTab} />

      <main className="flex-1 overflow-y-auto p-4 sm:p-5">
        {activeTab === 'estadisticas' && <AdminDashboardScreen />}
        {activeTab === 'pedido' && <NewOrderScreen />}
        {activeTab === 'pedidos' && <BoardScreen />}
        {activeTab === 'horarios' && <WindowsScreen />}
        {activeTab === 'carta' && <CatalogScreen />}
      </main>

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
