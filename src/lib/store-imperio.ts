// ========================================
// 🐉 ZUSTAND STORE - ESTADO GLOBAL IMPERIO
// ========================================

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ImperioUser, ImperioRide, UserRole } from './appwrite-imperio';

// Estado de autenticación
interface AuthState {
  user: ImperioUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: (user: ImperioUser | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isLoading: true,
      isAuthenticated: false,
      setUser: (user) => set({ user, isAuthenticated: !!user, isLoading: false }),
      setLoading: (isLoading) => set({ isLoading }),
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: 'quickride-auth',
    }
  )
);

// Estado del conductor
interface DriverState {
  isOnline: boolean;
  currentLocation: { lat: number; lng: number } | null;
  pendingRides: ImperioRide[];
  currentRide: ImperioRide | null;
  todayEarnings: number;
  todayRides: number;
  setOnline: (online: boolean) => void;
  setLocation: (location: { lat: number; lng: number }) => void;
  addPendingRide: (ride: ImperioRide) => void;
  removePendingRide: (rideId: string) => void;
  setCurrentRide: (ride: ImperioRide | null) => void;
  updateEarnings: (amount: number) => void;
}

export const useDriverStore = create<DriverState>((set) => ({
  isOnline: false,
  currentLocation: null,
  pendingRides: [],
  currentRide: null,
  todayEarnings: 0,
  todayRides: 0,
  setOnline: (isOnline) => set({ isOnline }),
  setLocation: (currentLocation) => set({ currentLocation }),
  addPendingRide: (ride) =>
    set((state) => ({
      pendingRides: [ride, ...state.pendingRides].slice(0, 10), // Max 10 viajes
    })),
  removePendingRide: (rideId) =>
    set((state) => ({
      pendingRides: state.pendingRides.filter((r) => r.$id !== rideId),
    })),
  setCurrentRide: (currentRide) => set({ currentRide }),
  updateEarnings: (amount) =>
    set((state) => ({
      todayEarnings: state.todayEarnings + amount,
      todayRides: state.todayRides + 1,
    })),
}));

// Estado del pasajero
interface PassengerState {
  origin: { address: string; lat: number; lng: number } | null;
  destination: { address: string; lat: number; lng: number } | null;
  currentRide: ImperioRide | null;
  priceEstimate: {
    price: number;
    originalPrice: number;
    discount: number;
    comparison: { uber: number; yango: number };
  } | null;
  setOrigin: (origin: { address: string; lat: number; lng: number } | null) => void;
  setDestination: (destination: { address: string; lat: number; lng: number } | null) => void;
  setCurrentRide: (ride: ImperioRide | null) => void;
  setPriceEstimate: (estimate: any) => void;
  clearTrip: () => void;
}

export const usePassengerStore = create<PassengerState>((set) => ({
  origin: null,
  destination: null,
  currentRide: null,
  priceEstimate: null,
  setOrigin: (origin) => set({ origin }),
  setDestination: (destination) => set({ destination }),
  setCurrentRide: (currentRide) => set({ currentRide }),
  setPriceEstimate: (priceEstimate) => set({ priceEstimate }),
  clearTrip: () => set({ origin: null, destination: null, priceEstimate: null }),
}));

// Estado CEO (métricas)
interface CEOState {
  todayMetrics: {
    rides: number;
    revenue: number;
    recharges: number;
    newUsers: number;
    newDrivers: number;
  };
  pendingPayments: number;
  updateMetrics: (metrics: Partial<CEOState['todayMetrics']>) => void;
  setPendingPayments: (count: number) => void;
}

export const useCEOStore = create<CEOState>((set) => ({
  todayMetrics: {
    rides: 0,
    revenue: 0,
    recharges: 0,
    newUsers: 0,
    newDrivers: 0,
  },
  pendingPayments: 0,
  updateMetrics: (metrics) =>
    set((state) => ({
      todayMetrics: { ...state.todayMetrics, ...metrics },
    })),
  setPendingPayments: (pendingPayments) => set({ pendingPayments }),
}));
