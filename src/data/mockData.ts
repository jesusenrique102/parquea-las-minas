export type AppMode = 'client' | 'backoffice'
export type AppView = 'driver' | 'tickets' | 'fiscal' | 'admin'
export type VehicleType = 'car' | 'moto'
export type PaymentMethod = 'pago_movil' | 'card' | 'zelle'

export interface Zone {
  id: string
  code: string
  name: string
  reference: string
  spotsApprox: number
}

export interface ParkingSession {
  id: string
  plate: string
  vehicleType: VehicleType
  zoneCode: string
  zoneName: string
  startedAt: number
  expiresAt: number
  durationMinutes: number
  amountUsd: number
  amountBs: number
  paymentMethod: PaymentMethod
  paymentRef: string
  endedEarly?: boolean
}

export interface SponsoredAd {
  id: string
  businessName: string
  category: string
  title: string
  description: string
  ctaLabel: string
  promoCode: string
  distanceText: string
  accentInitials: string
  active: boolean
  impressions: number
  clicks: number
}

export interface AppConfig {
  hourlyRateUsd: number
  motoDiscountFactor: number
  bcvRate: number
  graceMinutes: number
  pagoMovil: {
    bank: string
    phone: string
    rif: string
  }
}

export const LAS_MINAS_ZONES: Zone[] = [
  {
    id: 'z-1',
    code: 'LM-01',
    name: 'Av. Perimetral Las Minas',
    reference: 'Frente al C.C. La Colina',
    spotsApprox: 24,
  },
  {
    id: 'z-2',
    code: 'LM-02',
    name: 'Calle Principal Las Minas',
    reference: 'Zona bancaria y farmacias',
    spotsApprox: 18,
  },
  {
    id: 'z-3',
    code: 'LM-03',
    name: 'Redoma Las Minas',
    reference: 'Cafés, panaderías y locales',
    spotsApprox: 16,
  },
  {
    id: 'z-4',
    code: 'LM-04',
    name: 'Transversal 2 Las Minas',
    reference: 'Clínica y servicios médicos',
    spotsApprox: 14,
  },
]

export const DEFAULT_CONFIG: AppConfig = {
  hourlyRateUsd: 1.0,
  motoDiscountFactor: 0.5,
  bcvRate: 52.4,
  graceMinutes: 10,
  pagoMovil: {
    bank: 'Mercantil (0105)',
    phone: '0414-2894510',
    rif: 'J-50148290-3',
  },
}

export const INITIAL_ADS: SponsoredAd[] = [
  {
    id: 'ad-1',
    businessName: 'Café Alto San Antonio',
    category: 'Cafetería local',
    title: '10% de descuento en tu café hoy',
    description: 'Muestra tu ticket activo de Parquea a 1 cuadra de la Redoma Las Minas.',
    ctaLabel: 'Ver beneficio',
    promoCode: 'PARQUEA10',
    distanceText: 'A 120 m en Las Minas',
    accentInitials: 'CA',
    active: true,
    impressions: 342,
    clicks: 41,
  },
  {
    id: 'ad-2',
    businessName: 'Autolavado Express La Colina',
    category: 'Cuidado vehicular',
    title: 'Lavado rápido con aspirado en 25 min',
    description: 'Aprovecha tu visita a Las Minas. Estacionamiento incluido mientras esperas.',
    ctaLabel: 'Ver promoción',
    promoCode: 'MINASWASH',
    distanceText: 'A 2 cuadras',
    accentInitials: 'AE',
    active: true,
    impressions: 218,
    clicks: 19,
  },
  {
    id: 'ad-3',
    businessName: 'Farmacia Salud Los Altos',
    category: 'Salud y bienestar',
    title: 'Delivery sin costo en San Antonio',
    description: 'Retira en tienda en Av. Perimetral o pide directo por WhatsApp.',
    ctaLabel: 'Ver detalle',
    promoCode: 'SALUDLM',
    distanceText: 'Av. Perimetral',
    accentInitials: 'FS',
    active: false,
    impressions: 129,
    clicks: 12,
  },
]

export function createInitialSessions(now: number): ParkingSession[] {
  return [
    {
      id: 'TK-8412',
      plate: 'AB492CD',
      vehicleType: 'car',
      zoneCode: 'LM-01',
      zoneName: 'Av. Perimetral Las Minas',
      startedAt: now - 25 * 60 * 1000,
      expiresAt: now + 35 * 60 * 1000,
      durationMinutes: 60,
      amountUsd: 1.0,
      amountBs: 52.4,
      paymentMethod: 'pago_movil',
      paymentRef: '482910',
    },
    {
      id: 'TK-8409',
      plate: 'AF710KM',
      vehicleType: 'car',
      zoneCode: 'LM-02',
      zoneName: 'Calle Principal Las Minas',
      startedAt: now - 53 * 60 * 1000,
      expiresAt: now + 7 * 60 * 1000,
      durationMinutes: 60,
      amountUsd: 1.0,
      amountBs: 52.4,
      paymentMethod: 'pago_movil',
      paymentRef: '910342',
    },
    {
      id: 'TK-8404',
      plate: 'AA204M',
      vehicleType: 'moto',
      zoneCode: 'LM-03',
      zoneName: 'Redoma Las Minas',
      startedAt: now - 64 * 60 * 1000,
      expiresAt: now - 4 * 60 * 1000,
      durationMinutes: 60,
      amountUsd: 0.5,
      amountBs: 26.2,
      paymentMethod: 'card',
      paymentRef: 'VISA-4242',
    },
    {
      id: 'TK-8398',
      plate: 'AC883RT',
      vehicleType: 'car',
      zoneCode: 'LM-01',
      zoneName: 'Av. Perimetral Las Minas',
      startedAt: now - 140 * 60 * 1000,
      expiresAt: now - 20 * 60 * 1000,
      durationMinutes: 120,
      amountUsd: 2.0,
      amountBs: 104.8,
      paymentMethod: 'zelle',
      paymentRef: 'ZL-7712',
    },
  ]
}
