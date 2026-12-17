import {
  Car,
  Clock,
  LayoutDashboard,
  Moon,
  PanelLeftClose,
  ShieldCheck,
  SquarePen,
  Sun,
  X,
} from 'lucide-react'
import type { AppMode, AppView } from '../data/mockData'
import { cn, formatPlateDisplay } from '../lib/utils'
import { Button } from './ui/primitives'

interface SidebarProps {
  open: boolean
  onClose: () => void
  appMode: AppMode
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
  appMode,
  activeView,
  onSelectView,
  onNewTicket,
  savedPlates,
  onQuickPlate,
  activeTicketCount,
  darkMode,
  onToggleDarkMode,
}: SidebarProps) {
  const clientNavItems: {
    id: AppView
    label: string
    icon: typeof Car
    count?: number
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
      count: activeTicketCount > 0 ? activeTicketCount : undefined,
    },
  ]

  const backofficeNavItems: {
    id: AppView
    label: string
    icon: typeof Car
    count?: number
  }[] = [
    {
      id: 'admin',
      label: 'Panel Admin',
      icon: LayoutDashboard,
    },
    {
      id: 'fiscal',
      label: 'Vista Fiscal',
      icon: ShieldCheck,
    },
  ]

  const navItems = appMode === 'client' ? clientNavItems : backofficeNavItems

  const content = (
    <div className="flex h-full w-[260px] flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
      {/* Top row matching ChatGPT sidebar */}
      <div className="flex h-14 items-center justify-between px-3">
        <button
          onClick={() =>
            appMode === 'client' ? onNewTicket() : onSelectView('admin')
          }
          className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold tracking-tight text-sidebar-foreground hover:bg-sidebar-accent transition-colors cursor-pointer"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-border bg-background text-foreground text-[11px] font-semibold">
            P
          </span>
          <span>{appMode === 'client' ? 'Parquea' : 'Parquea Ops'}</span>
        </button>

        <div className="flex items-center gap-0.5">
          {appMode === 'client' && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onNewTicket}
              title="Nuevo ticket"
              className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
            >
              <SquarePen className="h-[18px] w-[18px]" strokeWidth={1.65} />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            title="Cerrar menú"
            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground"
          >
            <PanelLeftClose
              className="h-[18px] w-[18px] hidden md:block"
              strokeWidth={1.65}
            />
            <X className="h-[18px] w-[18px] md:hidden" strokeWidth={1.65} />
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
                  'w-full flex items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors cursor-pointer',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                    : 'text-sidebar-foreground/85 hover:bg-sidebar-accent/70'
                )}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className="h-[18px] w-[18px] shrink-0 text-muted-foreground"
                    strokeWidth={1.65}
                  />
                  {item.label}
                </span>
                {item.count !== undefined && (
                  <span className="tabular-nums text-xs text-muted-foreground">
                    {item.count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Saved Plates — Client mode only */}
        {appMode === 'client' && savedPlates.length > 0 && (
          <div>
            <p className="px-2.5 mb-1.5 text-[11px] font-medium text-muted-foreground">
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
                  className="group w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-[13px] text-sidebar-foreground/85 hover:bg-sidebar-accent transition-colors cursor-pointer"
                >
                  <span className="font-mono font-medium tracking-wide">
                    {formatPlateDisplay(plate)}
                  </span>
                  <span className="text-[11px] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                    Usar
                  </span>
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
          className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] text-sidebar-foreground/85 hover:bg-sidebar-accent transition-colors cursor-pointer"
        >
          {darkMode ? (
            <Sun
              className="h-[18px] w-[18px] text-muted-foreground"
              strokeWidth={1.65}
            />
          ) : (
            <Moon
              className="h-[18px] w-[18px] text-muted-foreground"
              strokeWidth={1.65}
            />
          )}
          <span>{darkMode ? 'Modo claro' : 'Modo oscuro'}</span>
        </button>

        <div className="px-2.5 py-1.5 text-[11px] leading-relaxed text-muted-foreground">
          <p className="font-medium text-sidebar-foreground/90">
            {appMode === 'client' ? 'Sector Las Minas' : 'Operación Las Minas'}
          </p>
          <p>San Antonio de los Altos</p>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <aside
        className={cn(
          'hidden md:block shrink-0 transition-[width] duration-200 overflow-hidden',
          open ? 'w-[260px]' : 'w-0'
        )}
      >
        {content}
      </aside>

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
