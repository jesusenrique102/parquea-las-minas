import { useState } from 'react'
import { ArrowUpRight, Check, MapPin, Sparkles, Tag } from 'lucide-react'
import type { SponsoredAd } from '../data/mockData'
import { Badge, Button, Modal } from './ui/primitives'
import { cn } from '../lib/utils'

interface SponsoredAdCardProps {
  ad: SponsoredAd | undefined
  variant?: 'full' | 'compact'
  onAdClick: (adId: string) => void
  className?: string
}

export function SponsoredAdCard({
  ad,
  variant = 'full',
  onAdClick,
  className,
}: SponsoredAdCardProps) {
  const [openOffer, setOpenOffer] = useState(false)
  const [copied, setCopied] = useState(false)

  if (!ad) return null

  const handleOpen = () => {
    onAdClick(ad.id)
    setOpenOffer(true)
  }

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(ad.promoCode).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <>
      <div
        className={cn(
          'rounded-2xl border border-border bg-secondary/55 transition-colors hover:bg-secondary/85',
          variant === 'full' ? 'p-4' : 'p-3',
          className
        )}
      >
        <div className="flex items-start gap-3.5">
          <div
            className={cn(
              'shrink-0 rounded-xl border border-border bg-background flex items-center justify-center font-semibold tracking-tight text-foreground',
              variant === 'full' ? 'h-11 w-11 text-sm' : 'h-9 w-9 text-xs'
            )}
          >
            {ad.accentInitials}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-medium text-muted-foreground">
                {ad.businessName}
              </span>
              <Badge variant="neutral" className="text-[11px] px-2 py-0">
                Patrocinado
              </Badge>
            </div>

            <p
              className={cn(
                'font-medium text-foreground mt-1 leading-snug',
                variant === 'full' ? 'text-sm' : 'text-xs'
              )}
            >
              {ad.title}
            </p>

            {variant === 'full' && (
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                {ad.description}
              </p>
            )}

            <div className="flex items-center justify-between gap-2 mt-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                <MapPin className="h-3 w-3" strokeWidth={1.75} />
                {ad.distanceText}
              </span>

              <Button
                variant="outline"
                size="sm"
                onClick={handleOpen}
                className="h-7 px-3 text-xs bg-background"
              >
                {ad.ctaLabel}
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={openOffer}
        onClose={() => setOpenOffer(false)}
        title={ad.businessName}
        subtitle={`${ad.category} · ${ad.distanceText}`}
      >
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-secondary/60 p-4">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-1.5">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
              Beneficio activo para usuarios de Parquea
            </div>
            <p className="text-base font-semibold text-foreground">{ad.title}</p>
            <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
              {ad.description}
            </p>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-background px-3.5 py-2.5">
            <div>
              <p className="text-[11px] text-muted-foreground">Código en tienda</p>
              <p className="font-mono text-sm font-semibold tracking-wider text-foreground mt-0.5">
                {ad.promoCode}
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={handleCopyCode}>
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                  Copiado
                </>
              ) : (
                <>
                  <Tag className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Copiar código
                </>
              )}
            </Button>
          </div>

          <Button
            variant="primary"
            className="w-full"
            onClick={() => setOpenOffer(false)}
          >
            Listo
          </Button>
        </div>
      </Modal>
    </>
  )
}
