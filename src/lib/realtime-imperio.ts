// ========================================
// 🐉 REALTIME IMPERIO - WEBSOCKETS EN TIEMPO REAL
// ========================================

'use client';

import { useEffect, useCallback } from 'react';
import { client, DB_ID, COLLECTIONS } from './appwrite-imperio';

type RealtimeCallback = (payload: {
  event: string;
  data: any;
  channels: string[];
}) => void;

// Hook para suscripción en tiempo real
export function useRealtime(
  collection: keyof typeof COLLECTIONS,
  callback: RealtimeCallback
) {
  useEffect(() => {
    const channel = `databases.${DB_ID}.collections.${COLLECTIONS[collection]}.documents`;
    
    const unsubscribe = client.subscribe(channel, (response) => {
      const eventType = response.events[0]?.split('.').pop() || 'unknown';
      
      callback({
        event: eventType,
        data: response.payload,
        channels: response.channels,
      });
    });

    return () => {
      unsubscribe();
    };
  }, [collection, callback]);
}

// Hook específico para viajes pendientes (conductores)
export function useRealtimeRides(
  onNewRide: (ride: any) => void,
  onRideUpdated: (ride: any) => void
) {
  const handleRealtime = useCallback((payload: { event: string; data: any }) => {
    if (payload.event === 'create' && payload.data.status === 'pending') {
      onNewRide(payload.data);
    } else if (payload.event === 'update') {
      onRideUpdated(payload.data);
    }
  }, [onNewRide, onRideUpdated]);

  useRealtime('RIDES', handleRealtime);
}

// Hook específico para pagos (CEO)
export function useRealtimePayments(onNewPayment: (payment: any) => void) {
  const handleRealtime = useCallback((payload: { event: string; data: any }) => {
    if (payload.event === 'create') {
      onNewPayment(payload.data);
    }
  }, [onNewPayment]);

  useRealtime('PAYMENTS', handleRealtime);
}

// Hook para tracking de ubicación conductor
export function useRealtimeDriverLocation(
  driverId: string,
  onLocationUpdate: (location: { lat: number; lng: number }) => void
) {
  const handleRealtime = useCallback((payload: { event: string; data: any }) => {
    if (payload.event === 'update' && payload.data.$id === driverId) {
      if (payload.data.currentLocation) {
        onLocationUpdate(payload.data.currentLocation);
      }
    }
  }, [driverId, onLocationUpdate]);

  useRealtime('DRIVERS', handleRealtime);
}
