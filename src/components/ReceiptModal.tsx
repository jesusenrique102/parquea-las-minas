import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import type { ParkingSession, SponsoredAd } from '../data/mockData'
import {
  formatBs,
  formatClockTime,
  formatPlateDisplay,
  formatUsd,
} from '../lib/utils'
import { SponsoredAdCard } from './SponsoredAdCard'
import { Badge, Button, Modal } from './ui/primitives'

interface ReceiptModalProps {
  session: ParkingSession | null
  onClose: () => void
  ad?: SponsoredAd
  onAdClick: (adId: string) => void
}

const METHOD_LABEL: Record<ParkingSession['paymentMethod'], string> = {
  pago_movil: 'Pago Móvil',
  card: 'Tarjeta',
  zelle: 'Zelle',
}

export function ReceiptModal({
  session,
  onClose,
  ad,
  onAdClick,
}: ReceiptModalProps) {
  const [copied, setCopied] = useState(false)

  if (!session) return null

  const handleCopySummary = () => {
    const text = `Parquea Las Minas | Ticket ${session.id} | Placa ${session.plate} | Zona ${session.zoneCode} | Hasta ${formatClockTime(session.expiresAt)} | Total ${formatUsd(session.amountUsd)}`
    navigator.clipboard?.writeText(text).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <Modal
      open={Boolean(session)}
      onClose={onClose}
      title="Recibo digital"
      subtitle={`Comprobante ${session.id} · Las Minas, San Antonio`}
    >
      <div className="space-y-4">
        <div className="rounded-2xl border border-border bg-secondary/45 p-4 space-y-2.5 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Placa</span>
            <span className="font-mono font-semibold text-foreground tracking-wider">
              {formatPlateDisplay(session.plate)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Zona</span>
            <span className="font-medium text-foreground">
              <span className="font-mono">{session.zoneCode}</span> · {session.zoneName}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Horario</span>
            <span className="font-mono tabular-nums text-foreground">
              {formatClockTime(session.startedAt)} a {formatClockTime(session.expiresAt)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Método</span>
            <Badge variant="neutral">
              {METHOD_LABEL[session.paymentMethod]} · Ref {session.paymentRef}
            </Badge>
          </div>
          <div className="border-t border-border pt-2.5 mt-2.5 flex items-center justify-between">
            <span className="font-medium text-foreground">Total pagado</span>
            <div className="text-right font-mono tabular-nums">
              <p className="font-semibold text-foreground">
                {formatUsd(session.amountUsd)}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatBs(session.amountBs)}
              </p>
            </div>
          </div>
        </div>

        <SponsoredAdCard ad={ad} variant="compact" onAdClick={onAdClick} />

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            className="flex-1"
            onClick={handleCopySummary}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" strokeWidth={2} />
                Copiado
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" strokeWidth={1.75} />
                Copiar recibo
              </>
            )}
          </Button>
          <Button variant="primary" className="flex-1" onClick={onClose}>
            Cerrar
          </Button>
        </div>
      </div>
    </Modal>
  )
}
