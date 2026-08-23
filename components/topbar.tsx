'use client'

import { Menu } from 'lucide-react'

type Props = {
  title: string
  onMenu: () => void
}

export function Topbar({ title, onMenu }: Props) {
  return (
    <header className="flex h-[54px] flex-shrink-0 items-center justify-between gap-2.5 border-b border-[#a81219] bg-[#c81e25] px-4 text-white shadow-xs">
      <div className="flex items-center gap-2.5">
        <button
          onClick={onMenu}
          aria-label="Abrir menú"
          className="rounded-md p-1.5 text-white/90 hover:bg-white/10 hover:text-white transition-colors sm:hidden cursor-pointer"
        >
          <Menu className="h-5 w-5" strokeWidth={2} />
        </button>
        <span className="text-[15px] font-bold text-white tracking-tight">{title}</span>
      </div>
    </header>
  )
}
