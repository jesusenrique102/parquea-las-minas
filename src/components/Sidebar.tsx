import {
  Car,
  Clock,
  LayoutDashboard,
  Moon,
  PanelLeftClose,
  Plus,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react'
import type { AppView } from '../data/mockData'
import { cn, formatPlateDisplay } from '../lib/utils'
import { Button } from './ui/primitives'

interface SidebarProps {
  open: boolean
  onClose: () => void
  activeView: AppView
  onSelectView: (view: AppView) => void
  onNewTicket: () => void
  savedPlates: string[]
  onQuickPlate: (plate: string) => void
  activeTicketCount: number
  darkMode: boolean
  onToggleDarkMode: () => void
}

export function Sidebar({
  open,
  onClose,
  activeView,
  onSelectView,
  onNewTicket,
  savedPlates,
  onQuickPlate,
  activeTicketCount,
  darkMode,
  onToggleDarkMode,
}: SidebarProps) {
  const navItems: {
    id: AppView
    label: string
    icon: typeof Car
    badge?: string
  }[] = [
    {
      id: 'driver',
      label: 'Estacionar',
      icon: Car,
    },
    {
      id: 'tickets',
      label: 'Mis tickets',
      icon: Clock,
      badge: activeTicketCount > 0 ? String(activeTicketCount) : undefined,
    },
    {
      id: 'fiscal',
      label: 'Vista Fiscal',
      icon: ShieldCheck,
    },
    {
      id: 'admin',
      label: 'Panel Admin',
      icon: LayoutDashboard,
    },
  ]

  const content = (
    <div className="flex h-full w-[260px] flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      {/* Top row matching ChatGPT sidebar */}
      <div className="flex h-14 items-center justify-between px-3">
        <button
          onClick={onNewTicket}
          className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent transition-colors cursor-pointer"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground text-xs font-semibold">
            P
          </span>
          <span>Parquea</span>
        </button>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={onNewTicket}
            title="Nuevo ticket"
            className="h-8 w-8 rounded-lg"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            title="Cerrar menú"
            className="h-8 w-8 rounded-lg"
          >
            <PanelLeftClose className="h-4 w-4 hidden md:block" strokeWidth={1.75} />
            <X className="h-4 w-4 md:hidden" strokeWidth={1.75} />
          </Button>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-2 space-y-6">
        <div className="space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeView === item.id
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectView(item.id)
                  if (window.innerWidth < 768) onClose()
                }}
                className={cn(
                  'w-full flex items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-sm transition-colors cursor-pointer',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                    : 'text-sidebar-foreground/85 hover:bg-sidebar-accent/70'
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                  {item.label}
                </span>
                {item.badge && (
                  <span className="font-mono tabular-nums text-[11px] rounded-full bg-primary text-primary-foreground px-1.5 py-0.5 leading-none">
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Saved Plates (ChatGPT history list feel) */}
        {savedPlates.length > 0 && (
          <div>
            <p className="px-3 mb-1.5 text-[11px] font-medium text-muted-foreground">
              Placas recientes
            </p>
            <div className="space-y-0.5">
              {savedPlates.map((plate) => (
                <button
                  key={plate}
                  onClick={() => {
                    onQuickPlate(plate)
                    if (window.innerWidth < 768) onClose()
                  }}
                  className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs text-sidebar-foreground/85 hover:bg-sidebar-accent transition-colors cursor-pointer"
                >
                  <span className="font-mono font-medium tracking-wide">
                    {formatPlateDisplay(plate)}
                  </span>
                  <span className="text-[11px] text-muted-foreground">Usar</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Bottom Footer */}
      <div className="border-t border-sidebar-border p-2.5 space-y-1">
        <button
          onClick={onToggleDarkMode}
          className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs text-sidebar-foreground hover:bg-sidebar-accent transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            {darkMode ? (
              <Sun className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.75} />
            )}
            {darkMode ? 'Modo claro' : 'Modo oscuro'}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {darkMode ? 'Claro' : 'Oscuro'}
          </span>
        </button>

        <div className="px-3 py-2 text-[11px] text-muted-foreground">
          <p className="font-medium text-sidebar-foreground">Sector Las Minas</p>
          <p>San Antonio de los Altos · Piloto MVP</p>
        </div>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={cn(
          'hidden md:block shrink-0 transition-[width] duration-200 overflow-hidden',
          open ? 'w-[260px]' : 'w-0'
        )}
      >
        {content}
      </aside>

      {/* Mobile slide-over drawer */}
      {open && (
        <div
          className="fixed inset-0 z-40 flex md:hidden bg-black/40 backdrop-blur-[1px] animate-in fade-in duration-150"
          onClick={onClose}
        >
          <div
            className="h-full animate-in slide-in-from-left duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {content}
          </div>
        </div>
      )}
    </>
  )
}
