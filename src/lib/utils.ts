import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function normalizePlate(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 7)
}

export function formatPlateDisplay(plate: string): string {
  const clean = normalizePlate(plate)
  if (clean.length <= 2) return clean
  if (clean.length <= 5) return `${clean.slice(0, 2)} ${clean.slice(2)}`
  return `${clean.slice(0, 2)} ${clean.slice(2, 5)} ${clean.slice(5)}`
}

export function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`
}

export function formatBs(amount: number): string {
  return `Bs ${amount.toLocaleString('es-VE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function formatClockTime(timestamp: number): string {
  const date = new Date(timestamp)
  const hours24 = date.getHours()
  const minutes = String(date.getMinutes()).padStart(2, '0')
  const suffix = hours24 >= 12 ? 'PM' : 'AM'
  const hours12 = hours24 % 12 || 12
  return `${hours12}:${minutes} ${suffix}`
}

export function formatCountdown(remainingMs: number): string {
  const clamped = Math.max(0, Math.floor(remainingMs / 1000))
  const hours = Math.floor(clamped / 3600)
  const minutes = Math.floor((clamped % 3600) / 60)
  const seconds = clamped % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}

export function getSessionStatus(expiresAt: number, now: number): 'active' | 'expiring' | 'grace' | 'expired' {
  const diff = expiresAt - now
  if (diff > 10 * 60 * 1000) return 'active'
  if (diff > 0) return 'expiring'
  if (diff > -10 * 60 * 1000) return 'grace'
  return 'expired'
}
