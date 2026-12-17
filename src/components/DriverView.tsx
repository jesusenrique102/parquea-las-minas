import { useState } from 'react'
import {
  ArrowLeft,
  ArrowUp,
  Bike,
  Car,
  Check,
  Copy,
  CreditCard,
  MapPin,
  Plus,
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
import { Button } from './ui/primitives'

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

const DURATION_OPTIONS = [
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
  const calcUsd = (mins: number) => Number(((mins / 60) * ratePerHour).toFixed(2))
  const amountUsd = calcUsd(durationMinutes)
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

  // 3. ACTIVE TICKET — Ultra clean, ChatGPT-like calm focus
  if (activeSession) {
    const remainingMs = activeSession.expiresAt - now
    const totalMs = Math.max(1, activeSession.expiresAt - activeSession.startedAt)
    const progress = Math.max(0, Math.min(100, (remainingMs / totalMs) * 100))
    const status = getSessionStatus(activeSession.expiresAt, now)

    const statusMeta = {
      active: {
        dot: 'bg-success-foreground',
        text: 'Ticket vigente',
        bar: 'bg-foreground',
      },
      expiring: {
        dot: 'bg-warning-foreground',
        text: 'Por vencer',
        bar: 'bg-warning-foreground',
      },
      grace: {
        dot: 'bg-warning-foreground',
        text: 'En tiempo de gracia',
        bar: 'bg-warning-foreground',
      },
      expired: {
        dot: 'bg-destructive',
        text: 'Tiempo vencido',
        bar: 'bg-destructive',
      },
    }[status]

    return (
      <div className="mx-auto flex w-full max-w-[640px] flex-1 flex-col justify-between px-4 py-8 sm:py-12">
        <div className="my-auto space-y-8">
          {/* Status + Plate */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span className={cn('h-2 w-2 rounded-full', statusMeta.dot)} />
              <span>{statusMeta.text}</span>
              <span>·</span>
              <span className="font-mono text-foreground">
                {formatPlateDisplay(activeSession.plate)}
              </span>
            </div>

            <p className="font-mono tabular-nums text-5xl sm:text-6xl font-semibold tracking-tight text-foreground">
              {formatCountdown(remainingMs)}
            </p>

            <p className="text-sm text-muted-foreground">
              {activeSession.zoneCode} · {activeSession.zoneName} · Vence a las{' '}
              <span className="font-mono tabular-nums text-foreground">
                {formatClockTime(activeSession.expiresAt)}
              </span>
            </p>
          </div>

          {/* Hairline progress */}
          <div className="mx-auto max-w-sm h-1 w-full rounded-full bg-secondary overflow-hidden">
            <div
              className={cn('h-full rounded-full transition-all duration-500', statusMeta.bar)}
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Two clear actions */}
          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            <Button
              variant="primary"
              size="lg"
              onClick={() => onExtendSession(activeSession.id, 30)}
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              Extender 30 min ({formatUsd(Number((ratePerHour / 2).toFixed(2)))})
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={() => onOpenReceipt(activeSession)}
            >
              <Receipt className="h-4 w-4" strokeWidth={1.75} />
              Ver recibo
            </Button>
          </div>

          <div className="flex items-center justify-center gap-5 text-xs text-muted-foreground">
            <button
              onClick={onStartAnother}
              className="hover:text-foreground transition-colors cursor-pointer"
            >
              Pagar otra placa
            </button>
            <span>·</span>
            <button
              onClick={() => onEndSession(activeSession.id)}
              className="hover:text-destructive transition-colors cursor-pointer"
            >
              Ya me retiré
            </button>
          </div>
        </div>

        {/* Sponsored Ad Slot cleanly anchored below */}
        <div className="pt-8">
          <SponsoredAdCard ad={activeAd} variant="full" onAdClick={onAdClick} />
        </div>
      </div>
    )
  }

  // 2. CHECKOUT — Flat, uncluttered, single surface
  if (step === 'checkout') {
    const canConfirm =
      paymentMethod !== 'pago_movil' || paymentRef.trim().length >= 4

    const copyAllPagoMovil = () => {
      const payload = `${config.pagoMovil.bank}\n${config.pagoMovil.phone}\n${config.pagoMovil.rif}\n${amountBs.toFixed(2)}`
      copyValue('all', payload)
    }

    return (
      <div className="mx-auto flex w-full max-w-[540px] flex-1 flex-col justify-center px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setStep('compose')}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
            Atrás
          </button>

          <span className="font-mono text-xs text-muted-foreground">
            {formatPlateDisplay(cleanPlate)} · {selectedZone.code}
          </span>
        </div>

        {/* Clean Total Header */}
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Paga {formatUsd(amountUsd)}{' '}
            <span className="text-base font-normal text-muted-foreground font-mono tabular-nums">
              ({formatBs(amountBs)})
            </span>
          </h1>
          <p className="text-sm text-muted-foreground">
            {durationMinutes >= 60 ? `${durationMinutes / 60} h` : `${durationMinutes} min`} en{' '}
            {selectedZone.name}, hasta las{' '}
            <span className="font-mono tabular-nums text-foreground">
              {formatClockTime(estimatedEnd)}
            </span>
            .
          </p>
        </div>

        {/* Method Switcher */}
        <div className="grid grid-cols-3 gap-1 rounded-full bg-secondary p-1">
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

        {/* Flat Payment Details */}
        {paymentMethod === 'pago_movil' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-border divide-y divide-border overflow-hidden">
              {[
                { key: 'bank', label: 'Banco', value: config.pagoMovil.bank },
                { key: 'phone', label: 'Teléfono', value: config.pagoMovil.phone },
                { key: 'rif', label: 'RIF', value: config.pagoMovil.rif },
                {
                  key: 'amount',
                  label: 'Monto',
                  value: amountBs.toFixed(2),
                  display: formatBs(amountBs),
                },
              ].map((row) => (
                <div
                  key={row.key}
                  className="flex items-center justify-between px-4 py-2.5 text-sm"
                >
                  <span className="text-muted-foreground">{row.label}</span>
                  <button
                    type="button"
                    onClick={() => copyValue(row.key, row.value)}
                    className="inline-flex items-center gap-2 font-mono text-sm text-foreground hover:opacity-75 transition-opacity cursor-pointer"
                  >
                    <span>{row.display ?? row.value}</span>
                    {copiedField === row.key ? (
                      <Check className="h-3.5 w-3.5 text-success-foreground" strokeWidth={2} />
                    ) : (
                      <Copy className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.75} />
                    )}
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={copyAllPagoMovil}
                className="text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                {copiedField === 'all' ? 'Datos copiados' : 'Copiar todos los datos'}
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-foreground">
                  Referencia del pago
                </label>
                <button
                  type="button"
                  onClick={() => setPaymentRef('482915')}
                  className="text-muted-foreground hover:text-foreground underline cursor-pointer"
                >
                  Llenar demo
                </button>
              </div>
              <input
                type="text"
                inputMode="numeric"
                value={paymentRef}
                onChange={(e) =>
                  setPaymentRef(e.target.value.replace(/\D/g, '').slice(0, 8))
                }
                placeholder="Últimos 4 a 6 dígitos"
                className="w-full h-11 rounded-2xl border border-input bg-background px-4 font-mono text-sm text-foreground placeholder:font-sans placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>
        )}

        {paymentMethod === 'card' && (
          <div className="rounded-2xl border border-border px-4 py-3.5 flex items-center justify-between">
            <span className="font-mono text-sm text-foreground">
              •••• •••• •••• 4242
            </span>
            <span className="text-xs text-muted-foreground">Visa Demo</span>
          </div>
        )}

        {paymentMethod === 'zelle' && (
          <div className="rounded-2xl border border-border px-4 py-3.5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Correo Zelle</p>
              <p className="font-mono text-sm text-foreground mt-0.5">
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
        )}

        <Button
          variant="primary"
          size="lg"
          className="w-full h-12"
          disabled={!canConfirm}
          onClick={handleConfirmPayment}
        >
          Activar ticket ahora
        </Button>
      </div>
    )
  }

  // 1. HOME — Pure ChatGPT Composition: Centered Heading + Clean Composer + Suggestion Pills + Subtle Bottom Ad
  return (
    <div className="mx-auto flex w-full max-w-[680px] flex-1 flex-col justify-between px-4 pb-5 pt-6">
      <div className="my-auto w-full space-y-5">
        {/* Single calm heading exactly like ChatGPT */}
        <h1 className="text-center text-[28px] sm:text-[32px] font-semibold tracking-[-0.02em] text-foreground">
          Estaciona en Las Minas
        </h1>

        {/* ChatGPT Composer Box */}
        <div className="rounded-[28px] border border-border bg-card dark:bg-secondary/90 px-4 pt-3.5 pb-3 chatgpt-composer-shadow transition-colors focus-within:border-foreground/25">
          {/* Row 1: Direct Plate Input */}
          <input
            type="text"
            value={plateInput}
            onChange={(e) => onPlateChange(normalizePlate(e.target.value))}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && plateValid) setStep('checkout')
            }}
            placeholder="Escribe tu placa (ej. AB123CD)"
            autoComplete="off"
            spellCheck={false}
            className="w-full bg-transparent px-1.5 py-1.5 text-lg font-mono font-medium uppercase tracking-wider text-foreground placeholder:font-sans placeholder:font-normal placeholder:normal-case placeholder:tracking-normal placeholder:text-base placeholder:text-muted-foreground focus:outline-none"
          />

          {/* Row 2: Composer Footer Bar (Left: subtle controls · Right: price + circular send CTA) */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={onOpenQrModal}
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-colors cursor-pointer"
              >
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span className="font-mono text-foreground">{selectedZone.code}</span>
                <span className="hidden sm:inline truncate max-w-[140px]">
                  {selectedZone.name}
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setVehicleType((v) => (v === 'car' ? 'moto' : 'car'))
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/80 px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-colors cursor-pointer"
                title="Cambiar tipo de vehículo"
              >
                {vehicleType === 'car' ? (
                  <>
                    <Car className="h-3.5 w-3.5 text-foreground" strokeWidth={1.75} />
                    <span>Carro</span>
                  </>
                ) : (
                  <>
                    <Bike className="h-3.5 w-3.5 text-foreground" strokeWidth={1.75} />
                    <span>Moto</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="font-mono tabular-nums text-xs text-muted-foreground">
                <strong className="font-semibold text-foreground">
                  {formatUsd(amountUsd)}
                </strong>{' '}
                · {formatBs(amountBs)}
              </span>

              <button
                type="button"
                disabled={!plateValid}
                onClick={() => setStep('checkout')}
                aria-label="Continuar al pago"
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-full transition-opacity cursor-pointer',
                  plateValid
                    ? 'bg-primary text-primary-foreground hover:opacity-85'
                    : 'bg-muted-foreground/25 text-background dark:text-background/70 cursor-not-allowed'
                )}
              >
                <ArrowUp className="h-4 w-4" strokeWidth={2.25} />
              </button>
            </div>
          </div>
        </div>

        {/* ChatGPT-style Suggestion Pills directly below Composer: Duration + Saved Plates */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {DURATION_OPTIONS.map((opt) => {
              const selected = durationMinutes === opt.minutes
              const price = calcUsd(opt.minutes)
              return (
                <button
                  key={opt.minutes}
                  type="button"
                  onClick={() => setDurationMinutes(opt.minutes)}
                  className={cn(
                    'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    selected
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background text-muted-foreground hover:text-foreground hover:bg-secondary/70'
                  )}
                >
                  <span>{opt.label}</span>
                  <span
                    className={cn(
                      'ml-1.5 font-mono tabular-nums',
                      selected ? 'opacity-85' : 'opacity-70'
                    )}
                  >
                    {formatUsd(price)}
                  </span>
                </button>
              )
            })}
          </div>

          {savedPlates.length > 0 && (
            <div className="flex items-center justify-center gap-1.5 flex-wrap text-xs text-muted-foreground">
              <span>Placas guardadas:</span>
              {savedPlates.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPlateChange(p)}
                  className={cn(
                    'rounded-full px-2.5 py-0.5 font-mono text-xs transition-colors cursor-pointer',
                    cleanPlate === p
                      ? 'bg-secondary text-foreground font-semibold'
                      : 'hover:bg-secondary/80 hover:text-foreground'
                  )}
                >
                  {formatPlateDisplay(p)}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Subtle Native Sponsored Ad Bar anchored cleanly at bottom */}
      <div className="pt-8">
        <SponsoredAdCard ad={activeAd} variant="minimal" onAdClick={onAdClick} />
      </div>
    </div>
  )
}
