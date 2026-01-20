// ========================================
// 🐉 APPWRITE IMPERIO - CONFIGURACIÓN CENTRAL
// ========================================

import { Client, Account, Databases, Storage, ID, Query } from 'appwrite';

// Cliente principal Appwrite
const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!);

// Servicios exportados
export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

// Re-exportar utilidades
export { ID, Query };
export { client };

// IDs de colecciones IMPERIALES
export const DB_ID = process.env.NEXT_PUBLIC_DB_ID || 'imperio_transporte';

export const COLLECTIONS = {
  USERS: process.env.NEXT_PUBLIC_COLLECTION_USERS || 'usuarios_imperio',
  RIDES: process.env.NEXT_PUBLIC_COLLECTION_RIDES || 'viajes_realtime',
  PAYMENTS: process.env.NEXT_PUBLIC_COLLECTION_PAYMENTS || 'transacciones_yape',
  DRIVERS: process.env.NEXT_PUBLIC_COLLECTION_DRIVERS || 'conductores_leales',
  REFERRALS: process.env.NEXT_PUBLIC_COLLECTION_REFERRALS || 'referidos_virales',
} as const;

// Número Yape CEO
export const YAPE_CEO = process.env.NEXT_PUBLIC_YAPE_CEO || '944507095';
export const WHATSAPP_CEO = process.env.NEXT_PUBLIC_WHATSAPP_CEO || '51944507095';

// Tipos de usuario
export type UserRole = 'passenger' | 'driver' | 'ceo';

// Estados de viaje
export type RideStatus = 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';

// Interfaces del Imperio
export interface ImperioUser {
  $id: string;
  phone: string;
  email?: string;
  name: string;
  role: UserRole;
  balance: number;
  referralCode: string;
  referredBy?: string;
  totalRides: number;
  rating: number;
  createdAt: string;
  isVerified: boolean;
  isBlocked: boolean;
}

export interface ImperioRide {
  $id: string;
  passengerId: string;
  driverId?: string;
  origin: {
    address: string;
    lat: number;
    lng: number;
  };
  destination: {
    address: string;
    lat: number;
    lng: number;
  };
  distance: number;
  duration: number;
  price: number;
  priceOriginal: number;
  discount: number;
  status: RideStatus;
  aiSuggestion?: string;
  createdAt: string;
  acceptedAt?: string;
  completedAt?: string;
}

export interface ImperioPayment {
  $id: string;
  userId: string;
  amount: number;
  type: 'recharge' | 'commission' | 'referral_bonus' | 'welcome_bonus';
  method: 'yape_ceo';
  status: 'pending' | 'verified' | 'rejected';
  yapeNumber: string;
  screenshotUrl?: string;
  verifiedBy?: string;
  createdAt: string;
  verifiedAt?: string;
}

export interface ImperioDriver extends ImperioUser {
  vehicleType: 'auto' | 'moto' | 'van';
  vehiclePlate: string;
  vehicleBrand: string;
  vehicleYear: number;
  licenseNumber: string;
  isOnline: boolean;
  currentLocation?: {
    lat: number;
    lng: number;
  };
  totalEarnings: number;
  commissionRate: number; // 0%, 5%, 10%
  joinedAt: string;
}

export interface ImperioReferral {
  $id: string;
  referrerId: string;
  referredId: string;
  level: 1 | 2 | 3;
  bonus: number;
  status: 'pending' | 'paid';
  createdAt: string;
  paidAt?: string;
}
