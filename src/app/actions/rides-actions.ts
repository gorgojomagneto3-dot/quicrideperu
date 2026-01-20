// ========================================
// 🐉 ACCIONES DE VIAJES - SERVER ACTIONS
// ========================================

'use server';

import { Client, Databases, ID, Query } from 'node-appwrite';
import { calcularPrecioChino, obtenerSugerenciaNegociacion } from './precio-chino';

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
  .setKey(process.env.APPWRITE_API_KEY || '');

const databases = new Databases(client);

const DB_ID = process.env.NEXT_PUBLIC_DB_ID || 'imperio_transporte';
const COLLECTIONS = {
  RIDES: process.env.NEXT_PUBLIC_COLLECTION_RIDES || 'viajes_realtime',
  USERS: process.env.NEXT_PUBLIC_COLLECTION_USERS || 'usuarios_imperio',
  DRIVERS: process.env.NEXT_PUBLIC_COLLECTION_DRIVERS || 'conductores_leales',
  PAYMENTS: process.env.NEXT_PUBLIC_COLLECTION_PAYMENTS || 'transacciones_yape',
};

// Crear solicitud de viaje
export async function crearSolicitudViaje(data: {
  passengerId: string;
  origin: { address: string; lat: number; lng: number };
  destination: { address: string; lat: number; lng: number };
  distanceKm: number;
  durationMin: number;
}) {
  try {
    // Obtener info del pasajero
    const passenger = await databases.getDocument(DB_ID, COLLECTIONS.USERS, data.passengerId);
    const esNuevo = passenger.totalRides === 0;

    // Calcular precio con IA china
    const now = new Date();
    const precio = await calcularPrecioChino({
      origen: data.origin.address,
      destino: data.destination.address,
      distanciaKm: data.distanceKm,
      hora: now.toTimeString().slice(0, 5),
      diaSemana: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][now.getDay()],
      usuarioEsNuevo: esNuevo,
      esConductorNuevo: false, // Se determina cuando acepta
    });

    // Obtener sugerencia de Don Lucho
    const sugerencia = await obtenerSugerenciaNegociacion({
      origen: data.origin.address,
      destino: data.destination.address,
      precioOfrecido: precio.precioFinal,
      distanciaKm: data.distanceKm,
    });

    // Crear viaje en DB
    const viaje = await databases.createDocument(
      DB_ID,
      COLLECTIONS.RIDES,
      ID.unique(),
      {
        passengerId: data.passengerId,
        driverId: null,
        origin: JSON.stringify(data.origin),
        destination: JSON.stringify(data.destination),
        distance: data.distanceKm,
        duration: data.durationMin,
        price: precio.precioFinal,
        priceOriginal: precio.comparativa.yango,
        discount: precio.descuentoPorcentaje,
        status: 'pending',
        aiSuggestion: sugerencia,
        comparativa: JSON.stringify(precio.comparativa),
        createdAt: new Date().toISOString(),
        acceptedAt: null,
        completedAt: null,
      }
    );

    return { 
      success: true, 
      ride: viaje,
      pricing: precio,
    };
  } catch (error: any) {
    console.error('Error creando viaje:', error);
    return { success: false, error: error.message };
  }
}

// Aceptar viaje (conductor)
export async function aceptarViaje(rideId: string, driverId: string) {
  try {
    // Verificar saldo del conductor
    const driver = await databases.getDocument(DB_ID, COLLECTIONS.USERS, driverId);
    
    if (driver.balance < 2) {
      return { 
        success: false, 
        error: 'Saldo insuficiente. Mínimo S/ 2 para aceptar viajes.',
        needsRecharge: true 
      };
    }

    // Verificar que el viaje siga pendiente
    const ride = await databases.getDocument(DB_ID, COLLECTIONS.RIDES, rideId);
    
    if (ride.status !== 'pending') {
      return { success: false, error: 'Este viaje ya fue tomado por otro conductor' };
    }

    // Actualizar viaje
    const updated = await databases.updateDocument(
      DB_ID,
      COLLECTIONS.RIDES,
      rideId,
      {
        driverId,
        status: 'accepted',
        acceptedAt: new Date().toISOString(),
      }
    );

    return { success: true, ride: updated };
  } catch (error: any) {
    console.error('Error aceptando viaje:', error);
    return { success: false, error: error.message };
  }
}

// Iniciar viaje
export async function iniciarViaje(rideId: string) {
  try {
    const updated = await databases.updateDocument(
      DB_ID,
      COLLECTIONS.RIDES,
      rideId,
      {
        status: 'in_progress',
        startedAt: new Date().toISOString(),
      }
    );

    return { success: true, ride: updated };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// Completar viaje
export async function completarViaje(rideId: string) {
  try {
    const ride = await databases.getDocument(DB_ID, COLLECTIONS.RIDES, rideId);
    
    // Obtener conductor
    const driver = await databases.getDocument(DB_ID, COLLECTIONS.DRIVERS, ride.driverId);
    
    // Calcular comisión según antigüedad
    const joinedAt = new Date(driver.joinedAt);
    const daysSinceJoin = Math.floor((Date.now() - joinedAt.getTime()) / (1000 * 60 * 60 * 24));
    
    let commissionRate = 0;
    if (daysSinceJoin > 60) commissionRate = 0.10;
    else if (daysSinceJoin > 30) commissionRate = 0.05;
    
    const commission = ride.price * commissionRate;
    const driverEarning = ride.price - commission;

    // Actualizar viaje
    const updated = await databases.updateDocument(
      DB_ID,
      COLLECTIONS.RIDES,
      rideId,
      {
        status: 'completed',
        completedAt: new Date().toISOString(),
        driverEarning,
        platformCommission: commission,
      }
    );

    // Actualizar balance del conductor
    await databases.updateDocument(
      DB_ID,
      COLLECTIONS.USERS,
      ride.driverId,
      {
        balance: driver.balance + driverEarning,
        totalRides: (driver.totalRides || 0) + 1,
      }
    );

    // Actualizar viajes del pasajero
    const passenger = await databases.getDocument(DB_ID, COLLECTIONS.USERS, ride.passengerId);
    await databases.updateDocument(
      DB_ID,
      COLLECTIONS.USERS,
      ride.passengerId,
      {
        totalRides: (passenger.totalRides || 0) + 1,
      }
    );

    return { success: true, ride: updated, driverEarning, commission };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// Cancelar viaje
export async function cancelarViaje(rideId: string, cancelledBy: 'passenger' | 'driver') {
  try {
    const updated = await databases.updateDocument(
      DB_ID,
      COLLECTIONS.RIDES,
      rideId,
      {
        status: 'cancelled',
        cancelledAt: new Date().toISOString(),
        cancelledBy,
      }
    );

    return { success: true, ride: updated };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// Obtener viajes pendientes cerca de ubicación
export async function obtenerViajesPendientes() {
  try {
    const rides = await databases.listDocuments(
      DB_ID,
      COLLECTIONS.RIDES,
      [
        Query.equal('status', 'pending'),
        Query.orderDesc('createdAt'),
        Query.limit(20),
      ]
    );

    // Parsear origen y destino
    const parsed = rides.documents.map((ride: any) => ({
      ...ride,
      origin: JSON.parse(ride.origin),
      destination: JSON.parse(ride.destination),
      comparativa: ride.comparativa ? JSON.parse(ride.comparativa) : null,
    }));

    return { success: true, rides: parsed };
  } catch (error: any) {
    return { success: false, error: error.message, rides: [] };
  }
}

// Obtener historial de viajes
export async function obtenerHistorialViajes(userId: string, role: 'passenger' | 'driver') {
  try {
    const queryField = role === 'passenger' ? 'passengerId' : 'driverId';
    
    const rides = await databases.listDocuments(
      DB_ID,
      COLLECTIONS.RIDES,
      [
        Query.equal(queryField, userId),
        Query.orderDesc('createdAt'),
        Query.limit(50),
      ]
    );

    const parsed = rides.documents.map((ride: any) => ({
      ...ride,
      origin: JSON.parse(ride.origin),
      destination: JSON.parse(ride.destination),
    }));

    return { success: true, rides: parsed };
  } catch (error: any) {
    return { success: false, error: error.message, rides: [] };
  }
}
