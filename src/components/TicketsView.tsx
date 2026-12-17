import { Clock, Plus, Receipt } from 'lucide-react'
import type { ParkingSession } from '../data/mockData'
import {
  formatBs,
  formatClockTime,
  formatCountdown,
  formatPlateDisplay,
  formatUsd,
  getSessionStatus,
} from '../lib/utils'
import { Badge, Button, Card } from './ui/primitives'

interface TicketsViewProps {
  now: number
  sessions: ParkingSession[]
  onSelectActive: (sessionId: string) => void
  onOpenReceipt: (session: ParkingSession) => void
  onNewTicket: () => void
}

export function TicketsView({
  now,
  sessions,
  onSelectActive,
  onOpenReceipt,
  onNewTicket,
}: TicketsViewProps) {
  return (
    <div className="mx-auto w-full max-w-[680px] px-4 py-6 sm:py-10 space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-foreground">
            Mis tickets
          </h1>
          <p className="text-[13px] text-muted-foreground mt-0.5">
            Historial reciente y tickets vigentes en Las Minas.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={onNewTicket}>
          <Plus className="h-3.5 w-3.5" strokeWidth={1.85} />
          Nuevo ticket
        </Button>
      </div>

      {sessions.length === 0 ? (
        <Card className="p-10 text-center space-y-3">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-muted-foreground">
            <Clock className="h-[18px] w-[18px]" strokeWidth={1.65} />
          </div>
          <p className="text-sm font-medium text-foreground">
            Aún no tienes tickets registrados
          </p>
          <p className="text-xs text-muted-foreground">
            Escanea un poste en Las Minas o ingresa tu placa para comenzar.
          </p>
          <Button variant="primary" size="sm" onClick={onNewTicket}>
            Estacionar ahora
          </Button>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {sessions.map((s) => {
            const status = s.endedEarly
              ? 'expired'
              : getSessionStatus(s.expiresAt, now)
            const isLive = status === 'active' || status === 'expiring'
            const badge = s.endedEarly
              ? { label: 'Finalizado', variant: 'neutral' as const }
              : {
                  active: { label: 'Vigente', variant: 'success' as const },
                  expiring: { label: 'Por vencer', variant: 'warning' as const },
                  grace: { label: 'En gracia', variant: 'warning' as const },
                  expired: { label: 'Vencido', variant: 'neutral' as const },
                }[status]

            return (
              <Card
                key={s.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 hover:bg-secondary/35 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-[15px] font-semibold tracking-wider text-foreground">
                      {formatPlateDisplay(s.plate)}
                    </span>
                    <Badge variant={badge.variant}>{badge.label}</Badge>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {s.id}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground tabular-nums">
                    <span className="font-medium text-foreground">{s.zoneCode}</span> ·{' '}
                    {s.zoneName} · {formatClockTime(s.startedAt)} a{' '}
                    {formatClockTime(s.expiresAt)}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <div className="text-left sm:text-right tabular-nums">
                    {isLive ? (
                      <p className="text-sm font-semibold text-foreground">
                        {formatCountdown(s.expiresAt - now)}
                      </p>
                    ) : (
                      <p className="text-sm font-semibold text-foreground">
                        {formatUsd(s.amountUsd)}
                      </p>
                    )}
                    <p className="text-[11px] text-muted-foreground">
                      {formatBs(s.amountBs)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {isLive && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => onSelectActive(s.id)}
                      >
                        Ver timer
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onOpenReceipt(s)}
                    >
                      <Receipt className="h-3.5 w-3.5" strokeWidth={1.65} />
                      Recibo
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
