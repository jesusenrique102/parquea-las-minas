import { useState } from 'react'
import {
  Check,
  Eye,
  Megaphone,
  MousePointerClick,
  Plus,
  SlidersHorizontal,
} from 'lucide-react'
import type { AppConfig, ParkingSession, SponsoredAd } from '../data/mockData'
import { formatBs, formatUsd, getSessionStatus } from '../lib/utils'
import { Badge, Button, Card } from './ui/primitives'

interface AdminViewProps {
  now: number
  sessions: ParkingSession[]
  config: AppConfig
  ads: SponsoredAd[]
  onUpdateConfig: (next: AppConfig) => void
  onToggleAd: (adId: string) => void
  onCreateAd: (ad: Omit<SponsoredAd, 'id' | 'impressions' | 'clicks'>) => void
  onNotify: (msg: string) => void
}

export function AdminView({
  now,
  sessions,
  config,
  ads,
  onUpdateConfig,
  onToggleAd,
  onCreateAd,
  onNotify,
}: AdminViewProps) {
  const [hourlyRate, setHourlyRate] = useState(String(config.hourlyRateUsd))
  const [bcvRate, setBcvRate] = useState(String(config.bcvRate))
  const [showAdForm, setShowAdForm] = useState(false)

  const [bizName, setBizName] = useState('')
  const [adTitle, setAdTitle] = useState('')
  const [adDesc, setAdDesc] = useState('')
  const [adPromo, setAdPromo] = useState('')
  const [adDistance, setAdDistance] = useState('En Las Minas')

  const activeSessionsCount = sessions.filter((s) => {
    if (s.endedEarly) return false
    const st = getSessionStatus(s.expiresAt, now)
    return st === 'active' || st === 'expiring'
  }).length

  const totalUsd = sessions.reduce((acc, s) => acc + s.amountUsd, 0)
  const totalBs = sessions.reduce((acc, s) => acc + s.amountBs, 0)
  const totalClicks = ads.reduce((acc, a) => acc + a.clicks, 0)
  const totalImpressions = ads.reduce((acc, a) => acc + a.impressions, 0)

  const handleSaveRates = () => {
    const parsedUsd = Math.max(0.25, parseFloat(hourlyRate) || config.hourlyRateUsd)
    const parsedBcv = Math.max(1, parseFloat(bcvRate) || config.bcvRate)
    onUpdateConfig({
      ...config,
      hourlyRateUsd: parsedUsd,
      bcvRate: parsedBcv,
    })
    onNotify('Tarifa y tasa BCV actualizadas en vivo')
  }

  const handleAddAd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!bizName.trim() || !adTitle.trim()) return
    const initials = bizName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('')
    onCreateAd({
      businessName: bizName.trim(),
      category: 'Comercio aliado',
      title: adTitle.trim(),
      description:
        adDesc.trim() || 'Presenta tu ticket activo de Parquea para disfrutar este beneficio.',
      ctaLabel: 'Ver beneficio',
      promoCode: (adPromo.trim() || 'LASMINAS').toUpperCase(),
      distanceText: adDistance.trim() || 'Sector Las Minas',
      accentInitials: initials || 'LM',
      active: true,
    })
    setBizName('')
    setAdTitle('')
    setAdDesc('')
    setAdPromo('')
    setShowAdForm(false)
    onNotify('Anuncio publicado en el espacio patrocinado')
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:py-10 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Panel de operación
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Control rápido de tarifas, recaudación y anuncios en Las Minas.
        </p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4 space-y-1">
          <p className="text-xs text-muted-foreground">Tickets activos</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-foreground">
            {activeSessionsCount}
          </p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-xs text-muted-foreground">Recaudación hoy</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-foreground">
            {formatUsd(totalUsd)}
          </p>
          <p className="font-mono tabular-nums text-[11px] text-muted-foreground">
            {formatBs(totalBs)}
          </p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-xs text-muted-foreground">Placas hoy</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-foreground">
            {sessions.length}
          </p>
        </Card>
        <Card className="p-4 space-y-1">
          <p className="text-xs text-muted-foreground">Anuncios (clics)</p>
          <p className="font-mono tabular-nums text-2xl font-semibold text-foreground">
            {totalClicks}
          </p>
          <p className="font-mono tabular-nums text-[11px] text-muted-foreground">
            {totalImpressions} vistas
          </p>
        </Card>
      </div>

      {/* Pricing & BCV Config */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} />
          <h2 className="text-sm font-semibold text-foreground">
            Tarifa y tasa del día
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground">
              Tarifa por hora (USD)
            </label>
            <input
              type="number"
              step="0.25"
              value={hourlyRate}
              onChange={(e) => setHourlyRate(e.target.value)}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 font-mono text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground">
              Tasa BCV (Bs por USD)
            </label>
            <input
              type="number"
              step="0.1"
              value={bcvRate}
              onChange={(e) => setBcvRate(e.target.value)}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 font-mono text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <Button variant="primary" onClick={handleSaveRates} className="h-10">
            <Check className="h-4 w-4" strokeWidth={2} />
            Guardar cambios
          </Button>
        </div>
      </Card>

      {/* Ad Slot Manager */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Megaphone className="h-4 w-4 text-muted-foreground" strokeWidth={1.75} />
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Espacio publicitario nativo
              </h2>
              <p className="text-xs text-muted-foreground">
                Los anuncios activos rotan en el ticket y en la pantalla principal.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowAdForm((v) => !v)}
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            {showAdForm ? 'Cancelar' : 'Nuevo anuncio'}
          </Button>
        </div>

        {showAdForm && (
          <form
            onSubmit={handleAddAd}
            className="rounded-2xl border border-border bg-secondary/45 p-4 space-y-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={bizName}
                onChange={(e) => setBizName(e.target.value)}
                placeholder="Nombre del comercio (ej. Panadería Las Minas)"
                className="h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <input
                type="text"
                value={adPromo}
                onChange={(e) => setAdPromo(e.target.value)}
                placeholder="Código promo (ej. MINAS15)"
                className="h-10 rounded-xl border border-input bg-background px-3 font-mono text-sm uppercase text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <input
              type="text"
              required
              value={adTitle}
              onChange={(e) => setAdTitle(e.target.value)}
              placeholder="Título corto de la oferta (máx. 45 caracteres)"
              maxLength={55}
              className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={adDesc}
                onChange={(e) => setAdDesc(e.target.value)}
                placeholder="Descripción breve en 1 línea"
                className="h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <input
                type="text"
                value={adDistance}
                onChange={(e) => setAdDistance(e.target.value)}
                placeholder="Ubicación (ej. Frente a la Redoma)"
                className="h-10 rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" variant="primary" size="sm">
                Publicar anuncio
              </Button>
            </div>
          </form>
        )}

        <div className="space-y-2.5">
          {ads.map((ad) => (
            <div
              key={ad.id}
              className="rounded-2xl border border-border bg-background p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="h-9 w-9 shrink-0 rounded-xl bg-secondary flex items-center justify-center text-xs font-semibold text-foreground">
                  {ad.accentInitials}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-foreground">
                      {ad.businessName}
                    </span>
                    <Badge variant={ad.active ? 'success' : 'neutral'}>
                      {ad.active ? 'Activo' : 'Pausado'}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {ad.title}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                <div className="flex items-center gap-3 font-mono tabular-nums text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1" title="Impresiones">
                    <Eye className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {ad.impressions}
                  </span>
                  <span className="inline-flex items-center gap-1" title="Clics">
                    <MousePointerClick className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {ad.clicks}
                  </span>
                </div>
                <Button
                  variant={ad.active ? 'outline' : 'primary'}
                  size="sm"
                  onClick={() => onToggleAd(ad.id)}
                >
                  {ad.active ? 'Pausar' : 'Activar'}
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
