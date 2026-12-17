import { useState } from 'react'
import { ArrowUpRight, Check, MapPin, Tag } from 'lucide-react'
import type { SponsoredAd } from '../data/mockData'
import { Button, Modal } from './ui/primitives'
import { cn } from '../lib/utils'

interface SponsoredAdCardProps {
  ad: SponsoredAd | undefined
  variant?: 'full' | 'compact' | 'minimal'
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
      {variant === 'minimal' ? (
        <button
          type="button"
          onClick={handleOpen}
          className={cn(
            'group w-full flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-transparent px-4 py-2.5 text-left transition-colors hover:bg-secondary/60 cursor-pointer',
            className
          )}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-secondary text-[11px] font-semibold text-foreground">
              {ad.accentInitials}
            </span>
            <div className="min-w-0">
              <p className="text-xs text-foreground truncate">
                <span className="font-medium">{ad.businessName}</span>
                <span className="text-muted-foreground"> · {ad.title}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 text-[11px] text-muted-foreground group-hover:text-foreground transition-colors">
            <span>Patrocinado</span>
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </div>
        </button>
      ) : (
        <div
          className={cn(
            'rounded-2xl border border-border bg-secondary/45 transition-colors hover:bg-secondary/75',
            variant === 'full' ? 'p-4' : 'p-3',
            className
          )}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={cn(
                'shrink-0 rounded-xl bg-background border border-border flex items-center justify-center font-semibold tracking-tight text-foreground',
                variant === 'full' ? 'h-10 w-10 text-xs' : 'h-9 w-9 text-xs'
              )}
            >
              {ad.accentInitials}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span>{ad.businessName}</span>
                <span>·</span>
                <span>Patrocinado</span>
              </div>
              <p className="text-sm font-medium text-foreground leading-snug mt-0.5 truncate">
                {ad.title}
              </p>
              {variant === 'full' && (
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                  {ad.description}
                </p>
              )}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleOpen}
              className="h-8 px-3 text-xs bg-background shrink-0"
            >
              {ad.ctaLabel}
            </Button>
          </div>
        </div>
      )}

      <Modal
        open={openOffer}
        onClose={() => setOpenOffer(false)}
        title={ad.businessName}
        subtitle={`${ad.category} · ${ad.distanceText}`}
      >
        <div className="space-y-4">
          <div className="rounded-2xl bg-secondary/60 p-4 space-y-1">
            <p className="text-base font-semibold text-foreground">{ad.title}</p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {ad.description}
            </p>
            <p className="text-xs text-muted-foreground pt-1 inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" strokeWidth={1.75} />
              {ad.distanceText}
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
                  Copiar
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
