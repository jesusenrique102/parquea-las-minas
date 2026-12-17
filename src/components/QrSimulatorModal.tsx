import { MapPin, QrCode } from 'lucide-react'
import { LAS_MINAS_ZONES, type Zone } from '../data/mockData'
import { cn } from '../lib/utils'
import { Modal } from './ui/primitives'

interface QrSimulatorModalProps {
  open: boolean
  onClose: () => void
  selectedZone: Zone
  onSelectZone: (zone: Zone) => void
}

export function QrSimulatorModal({
  open,
  onClose,
  selectedZone,
  onSelectZone,
}: QrSimulatorModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Simular escaneo QR en poste"
      subtitle="Elige el poste de Las Minas que acabas de escanear"
    >
      <div className="space-y-2">
        {LAS_MINAS_ZONES.map((zone) => {
          const isSelected = zone.code === selectedZone.code
          return (
            <button
              key={zone.id}
              onClick={() => {
                onSelectZone(zone)
                onClose()
              }}
              className={cn(
                'w-full flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-colors cursor-pointer',
                isSelected
                  ? 'border-primary bg-secondary/75'
                  : 'border-border bg-background hover:bg-secondary/50'
              )}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-secondary text-foreground">
                  <QrCode className="h-4 w-4" strokeWidth={1.75} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-foreground">
                      {zone.code}
                    </span>
                    <span className="text-sm font-medium text-foreground">
                      {zone.name}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" strokeWidth={1.75} />
                    {zone.reference}
                  </p>
                </div>
              </div>
              {isSelected && (
                <span className="text-xs font-medium text-foreground shrink-0">
                  Activa
                </span>
              )}
            </button>
          )
        })}
      </div>
    </Modal>
  )
}
