import { useState } from 'react'
import {
  ArrowLeft,
  ArrowUp,
  Bike,
  Car,
  Check,
  Clock,
  Copy,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  QrCode,
  Receipt,
  Smartphone,
  Wallet,
} from 'lucide-react'
import type {
  AppConfig,
  ParkingSession,
  PaymentMethod,
  SponsoredAd,
  VehicleType,
  Zone,
} from '../data/mockData'
import {
  cn,
  formatBs,
  formatClockTime,
  formatCountdown,
  formatPlateDisplay,
  formatUsd,
  getSessionStatus,
  normalizePlate,
} from '../lib/utils'
import { SponsoredAdCard } from './SponsoredAdCard'
import { Badge, Button, Card } from './ui/primitives'

interface DriverViewProps {
  now: number
  selectedZone: Zone
  config: AppConfig
  savedPlates: string[]
  plateInput: string
  onPlateChange: (val: string) => void
  activeSession: ParkingSession | null
  activeAd?: SponsoredAd
  onOpenQrModal: () => void
  onCreateSession: (params: {
    plate: string
    vehicleType: VehicleType
    durationMinutes: number
    amountUsd: number
    amountBs: number
    paymentMethod: PaymentMethod
    paymentRef: string
  }) => void
  onExtendSession: (sessionId: string, extraMinutes: number) => void
  onEndSession: (sessionId: string) => void
  onStartAnother: () => void
  onOpenReceipt: (session: ParkingSession) => void
  onAdClick: (adId: string) => void
}

const QUICK_DURATIONS = [
  { minutes: 30, label: '30 min' },
  { minutes: 60, label: '1 hora' },
  { minutes: 120, label: '2 horas' },
  { minutes: 180, label: '3 horas' },
]

export function DriverView({
  now,
  selectedZone,
  config,
  savedPlates,
  plateInput,
  onPlateChange,
  activeSession,
  activeAd,
  onOpenQrModal,
  onCreateSession,
  onExtendSession,
  onEndSession,
  onStartAnother,
  onOpenReceipt,
  onAdClick,
}: DriverViewProps) {
  const [step, setStep] = useState<'compose' | 'checkout'>('compose')
  const [vehicleType, setVehicleType] = useState<VehicleType>('car')
  const [durationMinutes, setDurationMinutes] = useState<number>(60)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pago_movil')
  const [paymentRef, setPaymentRef] = useState('')
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const ratePerHour =
    vehicleType === 'moto'
      ? config.hourlyRateUsd * config.motoDiscountFactor
      : config.hourlyRateUsd
  const amountUsd = Number(((durationMinutes / 60) * ratePerHour).toFixed(2))
  const amountBs = Number((amountUsd * config.bcvRate).toFixed(2))
  const estimatedEnd = now + durationMinutes * 60 * 1000
  const cleanPlate = normalizePlate(plateInput)
  const plateValid = cleanPlate.length >= 5

  const copyValue = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {})
    setCopiedField(key)
    setTimeout(() => setCopiedField(null), 1500)
  }

  const handleConfirmPayment = () => {
    const finalRef =
      paymentMethod === 'pago_movil'
        ? paymentRef.trim() || String(Math.floor(100000 + Math.random() * 899999))
        : paymentMethod === 'card'
          ? 'VISA-4242'
          : `ZL-${Math.floor(1000 + Math.random() * 8999)}`

    onCreateSession({
      plate: cleanPlate,
      vehicleType,
      durationMinutes,
      amountUsd,
      amountBs,
      paymentMethod,
      paymentRef: finalRef,
    })
    setStep('compose')
    setPaymentRef('')
  }

  // Active Ticket View
  if (activeSession) {
    const remainingMs = activeSession.expiresAt - now
    const totalMs = Math.max(1, activeSession.expiresAt - activeSession.startedAt)
    const progress = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100))
    const status = getSessionStatus(activeSession.expiresAt, now)

    const statusConfig = {
      active: { label: 'Ticket vigente', variant: 'success' as const },
      expiring: { label: 'Por vencer', variant: 'warning' as const },
      grace: { label: 'En tiempo de gracia', variant: 'warning' as const },
      expired: { label: 'Tiempo vencido', variant: 'danger' as const },
    }[status]

    return (
      <div className="mx-auto w-full max-w-xl px-4 py-6 sm:py-10 space-y-5">
        <div className="text-center space-y-1.5">
          <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
          <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-foreground">
            {status === 'expired'
              ? 'Tu tiempo terminó'
              : 'Tu vehículo está cubierto'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {activeSession.zoneCode} · {activeSession.zoneName}
          </p>
        </div>

        <Card className="p-6 chatgpt-composer-shadow rounded-[28px] space-y-6">
          {/* Timer + Plate */}
          <div className="flex flex-col items-center text-center space-y-2">
            <span className="text-xs font-medium text-muted-foreground">
              Tiempo restante
            </span>
            <p className="font-mono tabular-nums text-4xl sm:text-5xl font-semibold tracking-tight text-foreground">
              {formatCountdown(remainingMs)}
            </p>
            <p className="text-xs text-muted-foreground font-mono tabular-nums">
              Vence a las {formatClockTime(activeSession.expiresAt)} · Ticket{' '}
              {activeSession.id}
            </p>
          </div>

          {/* Minimalist Progress Bar */}
          <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-500',
                status === 'active' && 'bg-foreground',
                (status === 'expiring' || status === 'grace') && 'bg-warning-foreground',
                status === 'expired' && 'bg-destructive'
              )}
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Details row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-secondary/70 px-4 py-3">
              <p className="text-[11px] text-muted-foreground">Placa registrada</p>
              <p className="font-mono text-base font-semibold tracking-wider text-foreground mt-0.5">
                {formatPlateDisplay(activeSession.plate)}
              </p>
            </div>
            <div className="rounded-2xl bg-secondary/70 px-4 py-3">
              <p className="text-[11px] text-muted-foreground">Pagado</p>
              <p className="font-mono tabular-nums text-base font-semibold text-foreground mt-0.5">
                {formatUsd(activeSession.amountUsd)}{' '}
                <span className="text-xs font-normal text-muted-foreground">
                  · {formatBs(activeSession.amountBs)}
                </span>
              </p>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <Button
              variant="primary"
              size="lg"
              className="flex-1"
              onClick={() => onExtendSession(activeSession.id, 30)}
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              Extender 30 min ({formatUsd(Number((ratePerHour / 2).toFixed(2)))})
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => onOpenReceipt(activeSession)}
            >
              <Receipt className="h-4 w-4" strokeWidth={1.75} />
              Recibo
            </Button>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
            <button
              onClick={onStartAnother}
              className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              Pagar otra placa
            </button>
            <button
              onClick={() => onEndSession(activeSession.id)}
              className="text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
            >
              Ya me retiré
            </button>
          </div>
        </Card>

        {/* Native Sponsored Ad Slot — Primary monetization placement */}
        <SponsoredAdCard ad={activeAd} variant="full" onAdClick={onAdClick} />
      </div>
    )
  }

  // Checkout Step
  if (step === 'checkout') {
    const canConfirm =
      paymentMethod !== 'pago_movil' || paymentRef.trim().length >= 4

    return (
      <div className="mx-auto w-full max-w-xl px-4 py-6 sm:py-10 space-y-5">
        <button
          onClick={() => setStep('compose')}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          Volver a editar
        </button>

        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Confirma tu pago
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Tu ticket se activa al instante para el fiscal en {selectedZone.code}.
          </p>
        </div>

        {/* Summary Card */}
        <Card className="p-4 bg-secondary/45 space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Vehículo</span>
            <span className="font-mono font-semibold text-foreground tracking-wider">
              {formatPlateDisplay(cleanPlate)} ·{' '}
              {vehicleType === 'car' ? 'Carro' : 'Moto'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Zona y duración</span>
            <span className="font-medium text-foreground">
              {selectedZone.code} · {durationMinutes >= 60 ? `${durationMinutes / 60} h` : `${durationMinutes} min`} (hasta{' '}
              <span className="font-mono tabular-nums">{formatClockTime(estimatedEnd)}</span>)
            </span>
          </div>
          <div className="border-t border-border pt-2 mt-2 flex items-center justify-between">
            <span className="font-medium text-foreground">Total a pagar</span>
            <div className="text-right font-mono tabular-nums">
              <span className="font-semibold text-base text-foreground">
                {formatUsd(amountUsd)}
              </span>
              <span className="text-xs text-muted-foreground ml-2">
                {formatBs(amountBs)}
              </span>
            </div>
          </div>
        </Card>

        {/* Payment Method Tabs */}
        <div className="grid grid-cols-3 gap-1.5 rounded-full bg-secondary p-1">
          {[
            { id: 'pago_movil' as const, label: 'Pago Móvil', icon: Smartphone },
            { id: 'card' as const, label: 'Tarjeta', icon: CreditCard },
            { id: 'zelle' as const, label: 'Zelle', icon: Wallet },
          ].map((m) => {
            const Icon = m.icon
            const active = paymentMethod === m.id
            return (
              <button
                key={m.id}
                onClick={() => setPaymentMethod(m.id)}
                className={cn(
                  'flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-medium transition-colors cursor-pointer',
                  active
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                {m.label}
              </button>
            )
          })}
        </div>

        {/* Payment Method Body */}
        <Card className="p-5 rounded-[24px] space-y-4">
          {paymentMethod === 'pago_movil' && (
            <>
              <div className="space-y-2">
                {[
                  { key: 'bank', label: 'Banco', value: config.pagoMovil.bank },
                  { key: 'phone', label: 'Teléfono', value: config.pagoMovil.phone },
                  { key: 'rif', label: 'RIF', value: config.pagoMovil.rif },
                  {
                    key: 'amount',
                    label: 'Monto exacto',
                    value: amountBs.toFixed(2),
                    display: formatBs(amountBs),
                  },
                ].map((row) => (
                  <div
                    key={row.key}
                    className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5"
                  >
                    <div>
                      <p className="text-[11px] text-muted-foreground">{row.label}</p>
                      <p className="font-mono text-sm font-medium text-foreground">
                        {row.display ?? row.value}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyValue(row.key, row.value)}
                      className="h-7 px-2.5 text-xs"
                    >
                      {copiedField === row.key ? (
                        <>
                          <Check className="h-3.5 w-3.5" strokeWidth={2} />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                          Copiar
                        </>
                      )}
                    </Button>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-foreground">
                    Últimos 4 a 6 dígitos de referencia
                  </label>
                  <button
                    type="button"
                    onClick={() => setPaymentRef('482915')}
                    className="text-xs text-muted-foreground hover:text-foreground underline cursor-pointer"
                  >
                    Usar ref demo
                  </button>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={paymentRef}
                  onChange={(e) =>
                    setPaymentRef(e.target.value.replace(/\D/g, '').slice(0, 8))
                  }
                  placeholder="Ej. 482915"
                  className="w-full h-11 rounded-xl border border-input bg-background px-3.5 font-mono text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </>
          )}

          {paymentMethod === 'card' && (
            <div className="space-y-3 py-1">
              <p className="text-sm font-medium text-foreground">
                Pago rápido con tarjeta (Demo visual)
              </p>
              <div className="rounded-xl border border-border bg-secondary/45 px-3.5 py-3 flex items-center justify-between">
                <span className="font-mono text-sm text-foreground">
                  •••• •••• •••• 4242
                </span>
                <Badge variant="neutral">Visa Demo</Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Sin registro de cuenta. El cobro de {formatUsd(amountUsd)} se confirma en un toque.
              </p>
            </div>
          )}

          {paymentMethod === 'zelle' && (
            <div className="space-y-3 py-1">
              <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/45 px-3.5 py-3">
                <div>
                  <p className="text-[11px] text-muted-foreground">Correo Zelle</p>
                  <p className="font-mono text-sm text-foreground">
                    pagos@parquealasminas.com
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyValue('zelle', 'pagos@parquealasminas.com')}
                >
                  {copiedField === 'zelle' ? 'Copiado' : 'Copiar'}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Coloca tu placa <span className="font-mono font-medium text-foreground">{cleanPlate}</span> en la nota del Zelle y pulsa confirmar.
              </p>
            </div>
          )}

          <Button
            variant="primary"
            size="lg"
            className="w-full"
            disabled={!canConfirm}
            onClick={handleConfirmPayment}
          >
            Confirmar y activar ticket
          </Button>
        </Card>
      </div>
    )
  }

  // Default Step: ChatGPT-style Single-Focus Composer
  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-8 sm:py-14 space-y-6">
      {/* Greeting Header matching ChatGPT home */}
      <div className="text-center space-y-2">
        <button
          onClick={onOpenQrModal}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/60 px-3 py-1 text-xs font-medium text-foreground hover:bg-secondary transition-colors cursor-pointer"
        >
          <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span className="font-mono">{selectedZone.code}</span>
          <span className="text-muted-foreground">· {selectedZone.name}</span>
        </button>

        <h1 className="text-2xl sm:text-[32px] font-semibold tracking-tight text-foreground">
          ¿Qué placa vas a estacionar?
        </h1>
        <p className="text-sm text-muted-foreground">
          Sin descargar apps ni llenar registros. Listo en menos de 20 segundos.
        </p>
      </div>

      {/* ChatGPT Composer Container */}
      <div className="rounded-[28px] border border-border bg-card p-4 sm:p-5 chatgpt-composer-shadow space-y-4">
        {/* Top Row: Plate Input + Vehicle Type */}
        <div className="flex items-center gap-2.5">
          <input
            type="text"
            value={plateInput}
            onChange={(e) => onPlateChange(normalizePlate(e.target.value))}
            placeholder="Escribe tu placa (ej. AB123CD)"
            autoComplete="off"
            spellCheck={false}
            className="flex-1 bg-transparent text-lg sm:text-xl font-mono font-semibold uppercase tracking-wider text-foreground placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-base placeholder:text-muted-foreground focus:outline-none py-1 px-1"
          />

          <div className="flex items-center rounded-full bg-secondary p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setVehicleType('car')}
              className={cn(
                'flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                vehicleType === 'car'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Car className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">Carro</span>
            </button>
            <button
              type="button"
              onClick={() => setVehicleType('moto')}
              className={cn(
                'flex items-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                vehicleType === 'moto'
                  ? 'bg-background text-foreground shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Bike className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">Moto</span>
            </button>
          </div>
        </div>

        {/* Saved Plates Quick Chips */}
        {savedPlates.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap">
            {savedPlates.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => onPlateChange(p)}
                className={cn(
                  'rounded-full border px-2.5 py-1 font-mono text-xs transition-colors cursor-pointer',
                  cleanPlate === p
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-border bg-secondary/60 text-foreground hover:bg-secondary'
                )}
              >
                {formatPlateDisplay(p)}
              </button>
            ))}
          </div>
        )}

        {/* Duration Selector Pills */}
        <div className="pt-2 border-t border-border space-y-2.5">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" strokeWidth={1.75} />
              Tiempo de estacionamiento
            </span>
            <span className="font-mono tabular-nums">
              Hasta las {formatClockTime(estimatedEnd)}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {QUICK_DURATIONS.map((opt) => {
              const selected = durationMinutes === opt.minutes
              return (
                <button
                  key={opt.minutes}
                  type="button"
                  onClick={() => setDurationMinutes(opt.minutes)}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    selected
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-foreground hover:bg-accent'
                  )}
                >
                  {opt.label}
                </button>
              )
            })}

            <div className="ml-auto flex items-center gap-1 rounded-full border border-border bg-background px-1 py-0.5">
              <button
                type="button"
                onClick={() => setDurationMinutes((d) => Math.max(30, d - 30))}
                className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-secondary text-foreground cursor-pointer"
                aria-label="Restar 30 minutos"
              >
                <Minus className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
              <span className="px-1.5 font-mono tabular-nums text-xs text-foreground">
                {durationMinutes}m
              </span>
              <button
                type="button"
                onClick={() => setDurationMinutes((d) => Math.min(480, d + 30))}
                className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-secondary text-foreground cursor-pointer"
                aria-label="Sumar 30 minutos"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Composer Toolbar (matching ChatGPT submit bar) */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-border">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onOpenQrModal}
              className="rounded-full text-muted-foreground hover:text-foreground px-2.5"
            >
              <QrCode className="h-4 w-4" strokeWidth={1.75} />
              <span className="hidden sm:inline">Cambiar poste QR</span>
            </Button>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right font-mono tabular-nums leading-tight">
              <p className="text-sm font-semibold text-foreground">
                {formatUsd(amountUsd)}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {formatBs(amountBs)}
              </p>
            </div>

            <Button
              type="button"
              variant="primary"
              disabled={!plateValid}
              onClick={() => setStep('checkout')}
              className="h-10 px-4"
            >
              <span>Pagar</span>
              <ArrowUp className="h-4 w-4" strokeWidth={2} />
            </Button>
          </div>
        </div>
      </div>

      {/* Native Sponsored Ad Slot */}
      <SponsoredAdCard ad={activeAd} variant="full" onAdClick={onAdClick} />
    </div>
  )
}
