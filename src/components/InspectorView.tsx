import { useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lock,
  Plus,
  Search,
  ShieldCheck,
  XCircle,
} from 'lucide-react'
import {
  LAS_MINAS_ZONES,
  type AppConfig,
  type ParkingSession,
} from '../data/mockData'
import {
  cn,
  formatClockTime,
  formatCountdown,
  formatPlateDisplay,
  formatUsd,
  getSessionStatus,
  normalizePlate,
} from '../lib/utils'
import { Badge, Button, Card } from './ui/primitives'

interface InspectorViewProps {
  now: number
  sessions: ParkingSession[]
  config: AppConfig
  onAssistedCharge: (plate: string, zoneCode: string) => void
  onNotify: (msg: string) => void
}

export function InspectorView({
  now,
  sessions,
  config,
  onAssistedCharge,
  onNotify,
}: InspectorViewProps) {
  const [unlocked, setUnlocked] = useState(false)
  const [pin, setPin] = useState('')
  const [query, setQuery] = useState('')
  const [zoneFilter, setZoneFilter] = useState<string>('ALL')
  const [noticedPlates, setNoticedPlates] = useState<string[]>([])

  if (!unlocked) {
    return (
      <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-12">
        <Card className="p-6 rounded-[28px] chatgpt-composer-shadow space-y-5 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-secondary text-foreground">
            <Lock className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Acceso para Fiscales
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Verificación en calle de placas en Las Minas. PIN demo: 1234.
            </p>
          </div>
          <input
            type="password"
            inputMode="numeric"
            value={pin}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, '').slice(0, 4)
              setPin(v)
              if (v === '1234') setUnlocked(true)
            }}
            placeholder="Ingresa PIN de 4 dígitos"
            className="w-full h-11 rounded-xl border border-input bg-background px-4 text-center font-mono text-base tracking-[0.4em] text-foreground placeholder:tracking-normal placeholder:font-sans placeholder:text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <Button
            variant="primary"
            className="w-full"
            onClick={() => setUnlocked(true)}
          >
            Entrar con PIN demo
          </Button>
        </Card>
      </div>
    )
  }

  const cleanQuery = normalizePlate(query)
  const latestMatch = cleanQuery.length >= 3
    ? sessions.find((s) => s.plate.includes(cleanQuery))
    : undefined

  const filteredList = sessions.filter((s) => {
    const matchZone = zoneFilter === 'ALL' || s.zoneCode === zoneFilter
    const matchQuery = !cleanQuery || s.plate.includes(cleanQuery)
    return matchZone && matchQuery
  })

  const renderResultCard = () => {
    if (cleanQuery.length < 4) return null

    if (!latestMatch) {
      const hasNotice = noticedPlates.includes(cleanQuery)
      return (
        <Card className="p-5 rounded-2xl border-danger-foreground/25 bg-danger/45 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <XCircle className="h-6 w-6 text-danger-foreground shrink-0" strokeWidth={1.75} />
              <div>
                <p className="font-mono text-lg font-semibold tracking-wider text-foreground">
                  {formatPlateDisplay(cleanQuery)}
                </p>
                <p className="text-xs text-danger-foreground font-medium">
                  Sin ticket activo en Las Minas
                </p>
              </div>
            </div>
            <Badge variant="danger">Sin pago</Badge>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                onAssistedCharge(
                  cleanQuery,
                  zoneFilter === 'ALL' ? 'LM-01' : zoneFilter
                )
                setQuery('')
              }}
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2} />
              Cobro asistido 1 h ({formatUsd(config.hourlyRateUsd)})
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={hasNotice}
              onClick={() => {
                setNoticedPlates((prev) => [...prev, cleanQuery])
                onNotify(`Aviso de cortesía registrado para ${formatPlateDisplay(cleanQuery)}`)
              }}
            >
              {hasNotice ? 'Aviso registrado' : 'Registrar aviso de cortesía'}
            </Button>
          </div>
        </Card>
      )
    }

    const st = latestMatch.endedEarly
      ? 'expired'
      : getSessionStatus(latestMatch.expiresAt, now)

    const configMap = {
      active: {
        icon: CheckCircle2,
        badge: 'success' as const,
        label: 'Vigente',
        box: 'bg-success/45 border-success-foreground/20',
        iconColor: 'text-success-foreground',
      },
      expiring: {
        icon: Clock,
        badge: 'warning' as const,
        label: 'Por vencer',
        box: 'bg-warning/45 border-warning-foreground/20',
        iconColor: 'text-warning-foreground',
      },
      grace: {
        icon: AlertTriangle,
        badge: 'warning' as const,
        label: 'En gracia (10 min)',
        box: 'bg-warning/45 border-warning-foreground/20',
        iconColor: 'text-warning-foreground',
      },
      expired: {
        icon: XCircle,
        badge: 'danger' as const,
        label: 'Vencido',
        box: 'bg-danger/45 border-danger-foreground/20',
        iconColor: 'text-danger-foreground',
      },
    }[st]

    const Icon = configMap.icon

    return (
      <Card className={cn('p-5 rounded-2xl space-y-3', configMap.box)}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Icon className={cn('h-6 w-6 shrink-0', configMap.iconColor)} strokeWidth={1.75} />
            <div>
              <p className="font-mono text-lg font-semibold tracking-wider text-foreground">
                {formatPlateDisplay(latestMatch.plate)}
              </p>
              <p className="text-xs text-muted-foreground">
                {latestMatch.zoneCode} · {latestMatch.zoneName} · Vence{' '}
                {formatClockTime(latestMatch.expiresAt)}
              </p>
            </div>
          </div>
          <Badge variant={configMap.badge}>{configMap.label}</Badge>
        </div>

        <div className="flex items-center justify-between text-xs pt-2 border-t border-border/60">
          <span className="font-mono tabular-nums text-foreground font-medium">
            {st === 'active' || st === 'expiring'
              ? `Restan ${formatCountdown(latestMatch.expiresAt - now)}`
              : `Ticket ${latestMatch.id}`}
          </span>
          {(st === 'expired' || st === 'grace') && (
            <Button
              variant="primary"
              size="sm"
              onClick={() => onAssistedCharge(latestMatch.plate, latestMatch.zoneCode)}
            >
              Renovar 1 h en calle
            </Button>
          )}
        </div>
      </Card>
    )
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:py-10 space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-1">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
            Modo Fiscal activo
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Verificación de placas en calle
          </h1>
        </div>
        <Button variant="outline" size="sm" onClick={() => setUnlocked(false)}>
          Bloquear
        </Button>
      </div>

      {/* ChatGPT-style Search Composer */}
      <div className="rounded-[24px] border border-border bg-card px-4 py-3 chatgpt-composer-shadow flex items-center gap-3">
        <Search className="h-5 w-5 text-muted-foreground shrink-0" strokeWidth={1.75} />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(normalizePlate(e.target.value))}
          placeholder="Consulta rápida por placa (ej. AB492CD o prueba XY999ZZ)"
          className="flex-1 bg-transparent font-mono text-base uppercase tracking-wider text-foreground placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-sm placeholder:text-muted-foreground focus:outline-none"
        />
        {query && (
          <Button variant="ghost" size="sm" onClick={() => setQuery('')}>
            Limpiar
          </Button>
        )}
      </div>

      {renderResultCard()}

      {/* Zone filter pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <button
          onClick={() => setZoneFilter('ALL')}
          className={cn(
            'rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
            zoneFilter === 'ALL'
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-foreground hover:bg-accent'
          )}
        >
          Todas las zonas
        </button>
        {LAS_MINAS_ZONES.map((z) => (
          <button
            key={z.id}
            onClick={() => setZoneFilter(z.code)}
            className={cn(
              'rounded-full px-3 py-1.5 font-mono text-xs font-medium transition-colors cursor-pointer',
              zoneFilter === z.code
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-foreground hover:bg-accent'
            )}
          >
            {z.code}
          </button>
        ))}
      </div>

      {/* Live Sessions List */}
      <div className="space-y-2.5">
        <p className="text-xs font-medium text-muted-foreground">
          Vehículos registrados hoy ({filteredList.length})
        </p>
        {filteredList.map((s) => {
          const st = s.endedEarly ? 'expired' : getSessionStatus(s.expiresAt, now)
          const badge = {
            active: { label: 'Vigente', variant: 'success' as const },
            expiring: { label: 'Por vencer', variant: 'warning' as const },
            grace: { label: 'En gracia', variant: 'warning' as const },
            expired: { label: 'Vencido', variant: 'danger' as const },
          }[st]

          return (
            <Card
              key={s.id}
              className="px-4 py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="font-mono text-sm font-semibold tracking-wider text-foreground">
                  {formatPlateDisplay(s.plate)}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {s.zoneCode}
                </span>
                <Badge variant={badge.variant}>{badge.label}</Badge>
              </div>
              <span className="font-mono tabular-nums text-xs text-muted-foreground shrink-0">
                {st === 'active' || st === 'expiring'
                  ? formatCountdown(s.expiresAt - now)
                  : `Venció ${formatClockTime(s.expiresAt)}`}
              </span>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
