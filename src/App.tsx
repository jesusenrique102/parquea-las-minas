import { useEffect, useMemo, useState } from 'react'
import {
  ChevronDown,
  Moon,
  PanelLeftOpen,
  QrCode,
  Sun,
} from 'lucide-react'
import { AdminView } from './components/AdminView'
import { DriverView } from './components/DriverView'
import { InspectorView } from './components/InspectorView'
import { QrSimulatorModal } from './components/QrSimulatorModal'
import { ReceiptModal } from './components/ReceiptModal'
import { Sidebar } from './components/Sidebar'
import { TicketsView } from './components/TicketsView'
import { Button } from './components/ui/primitives'
import {
  createInitialSessions,
  DEFAULT_CONFIG,
  INITIAL_ADS,
  LAS_MINAS_ZONES,
  type AppConfig,
  type AppMode,
  type AppView,
  type ParkingSession,
  type PaymentMethod,
  type SponsoredAd,
  type VehicleType,
  type Zone,
} from './data/mockData'
import { formatPlateDisplay, getSessionStatus } from './lib/utils'

const STORAGE_KEY = 'parquea-las-minas-v1'

interface PersistedState {
  sessions: ParkingSession[]
  savedPlates: string[]
  ads: SponsoredAd[]
  config: AppConfig
  darkMode: boolean
}

function loadState(): PersistedState {
  const now = Date.now()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>
      return {
        sessions: parsed.sessions?.length
          ? parsed.sessions
          : createInitialSessions(now),
        savedPlates: parsed.savedPlates?.length
          ? parsed.savedPlates
          : ['AB492CD', 'AF710KM'],
        ads: parsed.ads?.length ? parsed.ads : INITIAL_ADS,
        config: parsed.config ?? DEFAULT_CONFIG,
        darkMode: Boolean(parsed.darkMode),
      }
    }
  } catch {
    // fallback to defaults
  }
  return {
    sessions: createInitialSessions(now),
    savedPlates: ['AB492CD', 'AF710KM'],
    ads: INITIAL_ADS,
    config: DEFAULT_CONFIG,
    darkMode: false,
  }
}

export default function App() {
  const initial = useMemo(() => loadState(), [])
  const [now, setNow] = useState(() => Date.now())
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [appMode, setAppMode] = useState<AppMode>('client')
  const [activeView, setActiveView] = useState<AppView>('driver')
  const [selectedZone, setSelectedZone] = useState<Zone>(LAS_MINAS_ZONES[0])
  const [sessions, setSessions] = useState<ParkingSession[]>(initial.sessions)
  const [savedPlates, setSavedPlates] = useState<string[]>(initial.savedPlates)
  const [ads, setAds] = useState<SponsoredAd[]>(initial.ads)
  const [config, setConfig] = useState<AppConfig>(initial.config)
  const [darkMode, setDarkMode] = useState<boolean>(initial.darkMode)

  const [plateInput, setPlateInput] = useState('')
  const [focusedSessionId, setFocusedSessionId] = useState<string | null>(null)
  const [qrModalOpen, setQrModalOpen] = useState(false)
  const [receiptSession, setReceiptSession] = useState<ParkingSession | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // Live 1-second clock for countdown timers
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])

  // Sync dark mode class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  // Persist prototype state to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        sessions,
        savedPlates,
        ads,
        config,
        darkMode,
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // ignore storage quota errors
    }
  }, [sessions, savedPlates, ads, config, darkMode])

  const notify = (msg: string) => {
    setToast(msg)
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr))
    }, 2800)
  }

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === focusedSessionId) ?? null,
    [sessions, focusedSessionId]
  )

  const activeTicketCount = useMemo(
    () =>
      sessions.filter((s) => {
        if (s.endedEarly) return false
        const st = getSessionStatus(s.expiresAt, now)
        return st === 'active' || st === 'expiring'
      }).length,
    [sessions, now]
  )

  const activeAd = useMemo(() => ads.find((a) => a.active), [ads])

  const handleCreateSession = (params: {
    plate: string
    vehicleType: VehicleType
    durationMinutes: number
    amountUsd: number
    amountBs: number
    paymentMethod: PaymentMethod
    paymentRef: string
  }) => {
    const start = Date.now()
    const newSession: ParkingSession = {
      id: `TK-${Math.floor(8500 + Math.random() * 1400)}`,
      plate: params.plate,
      vehicleType: params.vehicleType,
      zoneCode: selectedZone.code,
      zoneName: selectedZone.name,
      startedAt: start,
      expiresAt: start + params.durationMinutes * 60 * 1000,
      durationMinutes: params.durationMinutes,
      amountUsd: params.amountUsd,
      amountBs: params.amountBs,
      paymentMethod: params.paymentMethod,
      paymentRef: params.paymentRef,
    }
    setSessions((prev) => [newSession, ...prev])
    setSavedPlates((prev) =>
      [params.plate, ...prev.filter((p) => p !== params.plate)].slice(0, 5)
    )
    setFocusedSessionId(newSession.id)
    setPlateInput('')
    notify(`Ticket activo para ${formatPlateDisplay(params.plate)}`)
  }

  const handleExtendSession = (sessionId: string, extraMinutes: number) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s
        const rate =
          s.vehicleType === 'moto'
            ? config.hourlyRateUsd * config.motoDiscountFactor
            : config.hourlyRateUsd
        const extraUsd = Number(((extraMinutes / 60) * rate).toFixed(2))
        const extraBs = Number((extraUsd * config.bcvRate).toFixed(2))
        const baseTime = Math.max(s.expiresAt, Date.now())
        return {
          ...s,
          expiresAt: baseTime + extraMinutes * 60 * 1000,
          durationMinutes: s.durationMinutes + extraMinutes,
          amountUsd: Number((s.amountUsd + extraUsd).toFixed(2)),
          amountBs: Number((s.amountBs + extraBs).toFixed(2)),
        }
      })
    )
    notify(`Se agregaron ${extraMinutes} min a tu ticket`)
  }

  const handleEndSession = (sessionId: string) => {
    setSessions((prev) =>
      prev.map((s) =>
        s.id === sessionId ? { ...s, endedEarly: true, expiresAt: Date.now() } : s
      )
    )
    setFocusedSessionId(null)
    notify('Sesión finalizada. Buen viaje.')
  }

  const handleAssistedCharge = (plate: string, zoneCode: string) => {
    const zone =
      LAS_MINAS_ZONES.find((z) => z.code === zoneCode) ?? LAS_MINAS_ZONES[0]
    const start = Date.now()
    const amountUsd = config.hourlyRateUsd
    const amountBs = Number((amountUsd * config.bcvRate).toFixed(2))
    const created: ParkingSession = {
      id: `TK-${Math.floor(8500 + Math.random() * 1400)}`,
      plate,
      vehicleType: 'car',
      zoneCode: zone.code,
      zoneName: zone.name,
      startedAt: start,
      expiresAt: start + 60 * 60 * 1000,
      durationMinutes: 60,
      amountUsd,
      amountBs,
      paymentMethod: 'pago_movil',
      paymentRef: 'FISCAL',
    }
    setSessions((prev) => [created, ...prev])
    notify(`Cobro asistido activado para ${formatPlateDisplay(plate)}`)
  }

  const handleAdClick = (adId: string) => {
    setAds((prev) =>
      prev.map((a) =>
        a.id === adId
          ? { ...a, clicks: a.clicks + 1, impressions: a.impressions + 1 }
          : a
      )
    )
  }

  const handleToggleAd = (adId: string) => {
    setAds((prev) =>
      prev.map((a) => (a.id === adId ? { ...a, active: !a.active } : a))
    )
  }

  const handleCreateAd = (
    adData: Omit<SponsoredAd, 'id' | 'impressions' | 'clicks'>
  ) => {
    const created: SponsoredAd = {
      ...adData,
      id: `ad-${Date.now()}`,
      impressions: 1,
      clicks: 0,
    }
    setAds((prev) => [created, ...prev])
  }

  const handleSwitchMode = (nextMode: AppMode) => {
    setAppMode(nextMode)
    if (nextMode === 'client') {
      if (activeView !== 'driver' && activeView !== 'tickets') {
        setActiveView('driver')
      }
    } else {
      if (activeView !== 'admin' && activeView !== 'fiscal') {
        setActiveView('admin')
      }
    }
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        appMode={appMode}
        activeView={activeView}
        onSelectView={setActiveView}
        onNewTicket={() => {
          setAppMode('client')
          setFocusedSessionId(null)
          setActiveView('driver')
        }}
        savedPlates={savedPlates}
        onQuickPlate={(plate) => {
          setAppMode('client')
          setFocusedSessionId(null)
          setPlateInput(plate)
          setActiveView('driver')
        }}
        activeTicketCount={activeTicketCount}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
      />

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* ChatGPT-style Top Bar with Client / Backoffice Switch */}
        <header className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center px-3 sm:px-4 gap-2">
          {/* Left: Sidebar toggle + Context switcher */}
          <div className="flex items-center gap-1 min-w-0">
            {!sidebarOpen && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(true)}
                aria-label="Abrir menú"
                className="h-9 w-9 shrink-0 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <PanelLeftOpen className="h-[18px] w-[18px]" strokeWidth={1.65} />
              </Button>
            )}

            {appMode === 'client' ? (
              <button
                onClick={() => setQrModalOpen(true)}
                className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-foreground hover:bg-accent transition-colors cursor-pointer truncate"
              >
                <span className="truncate">
                  {sidebarOpen ? selectedZone.name : 'Parquea'}
                </span>
                <span className="text-muted-foreground font-normal shrink-0">
                  {selectedZone.code}
                </span>
                <ChevronDown
                  className="h-3.5 w-3.5 text-muted-foreground shrink-0"
                  strokeWidth={1.65}
                />
              </button>
            ) : (
              <span className="px-2 py-1.5 text-sm font-medium text-foreground truncate">
                {activeView === 'admin' ? 'Panel Admin' : 'Vista Fiscal'}
              </span>
            )}
          </div>

          {/* Center: Clean Client / Backoffice Mode Switch */}
          <div
            role="tablist"
            aria-label="Cambiar vista Cliente o Backoffice"
            className="inline-flex items-center rounded-full bg-secondary p-[3px]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={appMode === 'client'}
              onClick={() => handleSwitchMode('client')}
              className={`h-7 rounded-full px-3 text-xs font-medium transition-colors cursor-pointer ${
                appMode === 'client'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Cliente
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={appMode === 'backoffice'}
              onClick={() => handleSwitchMode('backoffice')}
              className={`h-7 rounded-full px-3 text-xs font-medium transition-colors cursor-pointer ${
                appMode === 'backoffice'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Backoffice
            </button>
          </div>

          {/* Right: Contextual Actions */}
          <div className="flex items-center justify-end gap-0.5">
            {appMode === 'client' && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setQrModalOpen(true)}
                aria-label="Escanear QR de poste"
                title="Cambiar poste QR"
                className="h-9 w-9 rounded-lg text-muted-foreground hover:text-foreground"
              >
                <QrCode className="h-[18px] w-[18px]" strokeWidth={1.65} />
              </Button>
            )}

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Cambiar tema"
              title={darkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
              className="h-9 w-9 rounded-lg text-muted-foreground hover:text-foreground"
            >
              {darkMode ? (
                <Sun className="h-[18px] w-[18px]" strokeWidth={1.65} />
              ) : (
                <Moon className="h-[18px] w-[18px]" strokeWidth={1.65} />
              )}
            </Button>
          </div>
        </header>

        {/* Scrollable Content Canvas */}
        <main className="flex-1 overflow-y-auto flex flex-col">
          {activeView === 'driver' && (
            <DriverView
              now={now}
              selectedZone={selectedZone}
              config={config}
              savedPlates={savedPlates}
              plateInput={plateInput}
              onPlateChange={setPlateInput}
              activeSession={activeSession}
              activeAd={activeAd}
              onOpenQrModal={() => setQrModalOpen(true)}
              onCreateSession={handleCreateSession}
              onExtendSession={handleExtendSession}
              onEndSession={handleEndSession}
              onStartAnother={() => setFocusedSessionId(null)}
              onOpenReceipt={(s) => setReceiptSession(s)}
              onAdClick={handleAdClick}
            />
          )}

          {activeView === 'tickets' && (
            <TicketsView
              now={now}
              sessions={sessions}
              onSelectActive={(id) => {
                setFocusedSessionId(id)
                setActiveView('driver')
              }}
              onOpenReceipt={(s) => setReceiptSession(s)}
              onNewTicket={() => {
                setFocusedSessionId(null)
                setActiveView('driver')
              }}
            />
          )}

          {activeView === 'fiscal' && (
            <InspectorView
              now={now}
              sessions={sessions}
              config={config}
              onAssistedCharge={handleAssistedCharge}
              onNotify={notify}
            />
          )}

          {activeView === 'admin' && (
            <AdminView
              now={now}
              sessions={sessions}
              config={config}
              ads={ads}
              onUpdateConfig={setConfig}
              onToggleAd={handleToggleAd}
              onCreateAd={handleCreateAd}
              onNotify={notify}
            />
          )}
        </main>
      </div>

      {/* Modals */}
      <QrSimulatorModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        selectedZone={selectedZone}
        onSelectZone={(z) => {
          setSelectedZone(z)
          notify(`Zona cambiada a ${z.code} · ${z.name}`)
        }}
      />

      <ReceiptModal
        session={receiptSession}
        onClose={() => setReceiptSession(null)}
        ad={activeAd}
        onAdClick={handleAdClick}
      />

      {/* Subtle ChatGPT-style floating toast */}
      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 rounded-full bg-primary text-primary-foreground px-4 py-2 text-xs font-medium shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-150">
          {toast}
        </div>
      )}
    </div>
  )
}
