import React from 'react'
import { X } from 'lucide-react'
import { cn } from '../../lib/utils'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'
  size?: 'sm' | 'md' | 'lg' | 'icon'
}

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-45 disabled:pointer-events-none',
        variant === 'primary' &&
          'bg-primary text-primary-foreground hover:opacity-88 rounded-full',
        variant === 'secondary' &&
          'bg-secondary text-secondary-foreground hover:bg-accent rounded-full',
        variant === 'outline' &&
          'border border-input bg-transparent text-foreground hover:bg-secondary rounded-full',
        variant === 'ghost' &&
          'bg-transparent text-foreground hover:bg-accent rounded-xl',
        variant === 'destructive' &&
          'bg-destructive text-destructive-foreground hover:opacity-90 rounded-full',
        size === 'sm' && 'h-8 px-3 text-xs',
        size === 'md' && 'h-10 px-4 text-sm',
        size === 'lg' && 'h-11 px-5 text-sm',
        size === 'icon' && 'h-9 w-9 p-0 rounded-xl',
        className
      )}
      {...props}
    />
  )
}

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral'
}

export function Badge({
  variant = 'neutral',
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium leading-4',
        variant === 'default' && 'bg-primary text-primary-foreground',
        variant === 'success' && 'bg-success text-success-foreground',
        variant === 'warning' && 'bg-warning text-warning-foreground',
        variant === 'danger' && 'bg-danger text-danger-foreground',
        variant === 'info' && 'bg-info text-info-foreground',
        variant === 'neutral' && 'bg-neutral text-neutral-foreground',
        className
      )}
      {...props}
    />
  )
}

export function Card({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border bg-card text-card-foreground',
        className
      )}
      {...props}
    />
  )
}

interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  children: React.ReactNode
}

export function Modal({ open, onClose, title, subtitle, children }: ModalProps) {
  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[2px] p-0 sm:p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-border bg-popover text-popover-foreground p-5 shadow-xl animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold tracking-tight">{title}</h3>
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
            )}
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Cerrar"
            className="h-8 w-8 rounded-full"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </Button>
        </div>
        {children}
      </div>
    </div>
  )
}
