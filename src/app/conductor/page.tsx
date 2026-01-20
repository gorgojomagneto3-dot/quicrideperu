// ========================================
// 🇵🇪 QUICKRIDE PERÚ - PANEL CONDUCTOR
// "Tu esfuerzo, tu ganancia"
// ========================================

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { useRealtimeRides } from '@/lib/realtime-imperio';
import { obtenerViajesPendientes, aceptarViaje, iniciarViaje, completarViaje } from '@/app/actions/rides-actions';
import { crearSolicitudRecarga } from '@/app/actions/payments-actions';
import { formatPrice, copyToClipboard, openWhatsAppCEO, getGreeting } from '@/lib/utils-imperio';
import { YAPE_CEO } from '@/lib/appwrite-imperio';

interface User {
  $id: string;
  name: string;
  phone: string;
  balance: number;
  role: string;
  referralCode: string;
  totalRides: number;
  rating: number;
}

interface Ride {
  $id: string;
  origin: { address: string; lat: number; lng: number };
  destination: { address: string; lat: number; lng: number };
  price: number;
  distance: number;
  duration: number;
  aiSuggestion?: string;
  status: string;
  passengerId: string;
}

export default function PanelConductor() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [estado, setEstado] = useState<'offline' | 'online' | 'viaje'>('offline');
  const [viajesPendientes, setViajesPendientes] = useState<Ride[]>([]);
  const [viajeActual, setViajeActual] = useState<Ride | null>(null);
  const [isLoadingRides, setIsLoadingRides] = useState(false);
  const [showRecarga, setShowRecarga] = useState(false);
  const [montoRecarga, setMontoRecarga] = useState(20);

  // Verificar si está bloqueado por saldo bajo
  const saldoBajo = (user?.balance || 0) < 2;

  // Cargar usuario desde localStorage
  useEffect(() => {
    const stored = localStorage.getItem('quickride_user');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.role !== 'driver') {
        router.push('/pasajero');
        return;
      }
      setUser(parsed);
    } else {
      router.push('/login');
    }
  }, [router]);

  // Cargar viajes pendientes
  const cargarViajes = useCallback(async () => {
    if (estado !== 'online') return;
    
    setIsLoadingRides(true);
    try {
      const result = await obtenerViajesPendientes();
      if (result.success) {
        setViajesPendientes(result.rides as Ride[]);
      }
    } catch (error) {
      console.error('Error cargando viajes:', error);
    } finally {
      setIsLoadingRides(false);
    }
  }, [estado]);

  // Polling de viajes cada 5 segundos cuando está online
  useEffect(() => {
    if (estado === 'online') {
      cargarViajes();
      const interval = setInterval(cargarViajes, 5000);
      return () => clearInterval(interval);
    }
  }, [estado, cargarViajes]);

  // Manejar nuevo viaje en tiempo real
  const handleNewRide = useCallback((ride: Ride) => {
    setViajesPendientes(prev => [ride, ...prev].slice(0, 10));
    toast('🚗 ¡Nuevo viaje disponible, causa!', { icon: '🔔' });
  }, []);

  const handleRideUpdated = useCallback((ride: Ride) => {
    if (ride.status !== 'pending') {
      setViajesPendientes(prev => prev.filter(r => r.$id !== ride.$id));
    }
  }, []);

  // Suscripción en tiempo real
  useRealtimeRides(handleNewRide, handleRideUpdated);

  // Aceptar viaje
  const handleAceptarViaje = async (ride: Ride) => {
    if (saldoBajo) {
      toast.error('Saldo insuficiente, hermano. Recarga mínimo S/ 2');
      setShowRecarga(true);
      return;
    }

    if (!user) return;

    try {
      const result = await aceptarViaje(ride.$id, user.$id);
      if (result.success) {
        setViajeActual({ ...ride, status: 'accepted' });
        setEstado('viaje');
        setViajesPendientes(prev => prev.filter(r => r.$id !== ride.$id));
        toast.success('🎉 ¡Viaje aceptado! Dirígete al punto de recogida');
      } else if (result.needsRecharge) {
        setShowRecarga(true);
        toast.error(result.error);
      } else {
        toast.error(result.error || 'Error al aceptar viaje');
      }
    } catch {
      toast.error('Error de conexión');
    }
  };

  // Iniciar viaje
  const handleIniciarViaje = async () => {
    if (!viajeActual) return;

    try {
      const result = await iniciarViaje(viajeActual.$id);
      if (result.success) {
        setViajeActual({ ...viajeActual, status: 'in_progress' });
        toast.success('🚗 ¡Viaje iniciado! Dirígete al destino');
      }
    } catch {
      toast.error('Error al iniciar viaje');
    }
  };

  // Completar viaje
  const handleCompletarViaje = async () => {
    if (!viajeActual) return;

    try {
      const result = await completarViaje(viajeActual.$id);
      if (result.success) {
        toast.success(`💰 ¡Viaje completado! Ganaste ${formatPrice(result.driverEarning || 0)}`);
        
        // Actualizar saldo local
        if (user && result.driverEarning) {
          const newBalance = user.balance + result.driverEarning;
          const updatedUser = { ...user, balance: newBalance, totalRides: user.totalRides + 1 };
          setUser(updatedUser);
          localStorage.setItem('quickride_user', JSON.stringify(updatedUser));
        }
        
        setViajeActual(null);
        setEstado('online');
      }
    } catch {
      toast.error('Error al completar viaje');
    }
  };

  // Solicitar recarga
  const handleSolicitarRecarga = async () => {
    if (!user) return;

    try {
      const result = await crearSolicitudRecarga({
        userId: user.$id,
        amount: montoRecarga,
      });

      if (result.success) {
        toast.success('Solicitud enviada. Envía tu Yape y comparte captura por WhatsApp');
        openWhatsAppCEO(`Hola, soy ${user.name}. Envié S/ ${montoRecarga} por Yape para recargar mi cuenta de conductor QuickRide Perú. Mi número: ${user.phone}`);
        setShowRecarga(false);
      }
    } catch {
      toast.error('Error al crear solicitud');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen gradient-peru-dark flex items-center justify-center">
        <div className="text-center">
          <div className="text-7xl mb-4 animate-float">🇵🇪</div>
          <p className="text-gray-400">Cargando panel de conductor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-peru-dark text-white pb-24">
      {/* Header */}
      <header className="p-6 border-b border-white/10 bg-white/5">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-gray-400 text-sm">{getGreeting()}</p>
            <h1 className="text-2xl font-bold">{user.name}</h1>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-yellow-400 flex items-center gap-1">
                <span>⭐</span>
                <span className="font-medium">{user.rating.toFixed(1)}</span>
              </span>
              <span className="text-gray-600">|</span>
              <span className="text-gray-400">{user.totalRides} viajes</span>
            </div>
          </div>
          <div className="text-right">
            <div className={`text-3xl font-bold ${saldoBajo ? 'text-red-400' : 'text-green-400'}`}>
              {formatPrice(user.balance)}
            </div>
            <div className="text-sm text-gray-400">Saldo disponible</div>
            <button
              onClick={() => setShowRecarga(true)}
              className="mt-2 text-sm text-yellow-400 hover:text-yellow-300 font-medium flex items-center gap-1 ml-auto"
            >
              <span>+</span>
              <span>Recargar</span>
            </button>
          </div>
        </div>

        {/* Alerta saldo bajo */}
        {saldoBajo && (
          <div className="mt-4 p-4 gradient-peru rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="text-2xl">⚠️</div>
                <div>
                  <div className="font-bold">¡Ojo, hermano!</div>
                  <div className="text-sm text-white/80">Recarga mínimo S/ 2 para aceptar viajes</div>
                </div>
              </div>
              <button
                onClick={() => setShowRecarga(true)}
                className="bg-white text-red-600 px-5 py-2.5 rounded-xl font-bold hover:bg-gray-100 transition"
              >
                Recargar
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Botón ONLINE/OFFLINE */}
      {!viajeActual && (
        <div className="p-6">
          <button
            onClick={() => setEstado(estado === 'online' ? 'offline' : 'online')}
            disabled={saldoBajo && estado === 'offline'}
            className={`w-full py-6 rounded-2xl text-xl font-bold transition-all ${
              estado === 'online'
                ? 'bg-gradient-to-r from-green-600 to-emerald-700 shadow-lg shadow-green-500/30'
                : 'bg-gradient-to-r from-gray-700 to-gray-800'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {estado === 'online' ? (
              <span className="flex items-center justify-center gap-3">
                <span className="w-3 h-3 bg-green-300 rounded-full animate-pulse"></span>
                <span>EN LÍNEA - Aceptando viajes</span>
              </span>
            ) : (
              <span className="flex items-center justify-center gap-3">
                <span className="w-3 h-3 bg-gray-500 rounded-full"></span>
                <span>OFFLINE - Tocar para activar</span>
              </span>
            )}
          </button>
        </div>
      )}

      {/* Viaje actual */}
      {viajeActual && (
        <div className="p-6">
          <div className="bg-gradient-to-br from-blue-900/50 to-indigo-900/50 rounded-2xl p-6 border border-blue-500/30">
            <div className="flex items-center gap-3 mb-4">
              <div className="text-3xl">🚗</div>
              <div>
                <div className="text-sm text-blue-300">VIAJE EN CURSO</div>
                <div className="font-bold text-lg">
                  {viajeActual.status === 'accepted' ? 'Recogiendo pasajero...' : 'En camino al destino...'}
                </div>
              </div>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-start gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full mt-1.5"></div>
                <div>
                  <div className="text-sm text-gray-400">Origen</div>
                  <div className="font-medium">{viajeActual.origin.address}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-3 h-3 bg-red-500 rounded-full mt-1.5"></div>
                <div>
                  <div className="text-sm text-gray-400">Destino</div>
                  <div className="font-medium">{viajeActual.destination.address}</div>
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center mb-4 p-4 bg-black/30 rounded-xl">
              <div>
                <div className="text-sm text-gray-400">Ganarás</div>
                <div className="text-2xl font-bold text-green-400">
                  {formatPrice(viajeActual.price * 0.95)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-400">Distancia</div>
                <div className="font-bold">{viajeActual.distance.toFixed(1)} km</div>
              </div>
            </div>

            {viajeActual.status === 'accepted' ? (
              <button
                onClick={handleIniciarViaje}
                className="w-full py-4 btn-gold text-lg"
              >
                🚀 PASAJERO RECOGIDO - INICIAR VIAJE
              </button>
            ) : (
              <button
                onClick={handleCompletarViaje}
                className="w-full py-4 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl font-bold text-lg"
              >
                ✅ LLEGAMOS - COMPLETAR VIAJE
              </button>
            )}
          </div>
        </div>
      )}

      {/* Viajes disponibles */}
      {estado === 'online' && !viajeActual && (
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <span>🔥</span>
              <span>Viajes Disponibles</span>
            </h2>
            {isLoadingRides && (
              <div className="text-sm text-gray-400">Actualizando...</div>
            )}
          </div>

          {viajesPendientes.length === 0 ? (
            <div className="text-center py-16 bg-white/5 rounded-2xl">
              <div className="text-5xl mb-4">📡</div>
              <p className="text-gray-400 font-medium">Buscando viajes cercanos...</p>
              <p className="text-sm text-gray-500 mt-2">Los viajes aparecerán aquí al toque</p>
            </div>
          ) : (
            <div className="space-y-4">
              {viajesPendientes.map((viaje) => (
                <div key={viaje.$id} className="bg-white/5 backdrop-blur-sm rounded-2xl p-5 border border-white/10">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-2.5 h-2.5 bg-green-500 rounded-full"></div>
                        <div className="font-medium">{viaje.origin.address}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 bg-red-500 rounded-full"></div>
                        <div className="font-medium">{viaje.destination.address}</div>
                      </div>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-2xl font-bold text-yellow-400">{formatPrice(viaje.price)}</div>
                      <div className="text-sm text-gray-400">{viaje.distance.toFixed(1)} km</div>
                    </div>
                  </div>

                  {/* Sugerencia IA */}
                  {viaje.aiSuggestion && (
                    <div className="mb-4 p-3 bg-black/30 rounded-xl">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center text-xs">
                          💡
                        </div>
                        <div className="font-bold text-sm text-yellow-400">Consejo:</div>
                      </div>
                      <div className="text-gray-300 text-sm">{viaje.aiSuggestion}</div>
                    </div>
                  )}

                  <button
                    onClick={() => handleAceptarViaje(viaje)}
                    disabled={saldoBajo}
                    className="w-full btn-peru !py-3.5 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    ✅ Aceptar (Ganas: {formatPrice(viaje.price * 0.95)})
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal Recarga Yape */}
      {showRecarga && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6 z-50">
          <div className="bg-gray-900 rounded-3xl p-6 max-w-md w-full border border-white/10">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <span>💸</span>
                <span>Recargar Saldo</span>
              </h3>
              <button
                onClick={() => setShowRecarga(false)}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition"
              >
                ✕
              </button>
            </div>

            <div className="space-y-5">
              {/* Número Yape */}
              <div className="btn-yape !p-5 !rounded-2xl text-center">
                <div className="text-sm opacity-90 mb-1">Envía Yape a:</div>
                <div className="text-3xl font-bold font-mono mb-1">{YAPE_CEO}</div>
                <div className="text-sm opacity-90">QuickRide Perú</div>
                <button
                  onClick={() => {
                    copyToClipboard(YAPE_CEO);
                    toast.success('Número copiado');
                  }}
                  className="mt-4 w-full bg-white/20 hover:bg-white/30 py-2.5 rounded-xl font-bold transition"
                >
                  📋 Copiar Número
                </button>
              </div>

              {/* Selector de monto */}
              <div>
                <label className="block text-sm text-gray-400 mb-3">Selecciona monto:</label>
                <div className="grid grid-cols-4 gap-2">
                  {[5, 10, 20, 50].map((monto) => (
                    <button
                      key={monto}
                      onClick={() => setMontoRecarga(monto)}
                      className={`p-3.5 rounded-xl text-center font-bold transition ${
                        montoRecarga === monto
                          ? 'bg-yellow-500 text-black'
                          : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                    >
                      S/ {monto}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bono primera recarga */}
              <div className="bg-yellow-900/30 p-4 rounded-xl border border-yellow-500/30">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🎁</span>
                  <div className="text-sm">
                    <span className="font-bold text-yellow-400">+20% BONO</span>
                    <span className="text-gray-400"> en tu primera recarga</span>
                  </div>
                </div>
              </div>

              {/* Instrucciones */}
              <div className="text-sm text-gray-400 space-y-2">
                <p>1. Envía S/ {montoRecarga} al Yape {YAPE_CEO}</p>
                <p>2. Toma captura del comprobante</p>
                <p>3. Presiona el botón y envía la captura por WhatsApp</p>
                <p>4. Tu saldo se actualizará al toque</p>
              </div>

              {/* Botón confirmar */}
              <button
                onClick={handleSolicitarRecarga}
                className="w-full btn-peru !py-4"
              >
                📱 Ya envié, confirmar por WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Navegación inferior */}
      <nav className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-sm border-t border-white/10 p-4 safe-bottom">
        <div className="flex justify-around max-w-md mx-auto">
          <Link href="/conductor" className="text-center text-red-400">
            <div className="text-2xl">🏠</div>
            <div className="text-xs font-medium mt-1">Inicio</div>
          </Link>
          <Link href="/conductor/historial" className="text-center text-gray-400 hover:text-white transition">
            <div className="text-2xl">📋</div>
            <div className="text-xs mt-1">Historial</div>
          </Link>
          <Link href="/conductor/referidos" className="text-center text-gray-400 hover:text-white transition">
            <div className="text-2xl">💰</div>
            <div className="text-xs mt-1">Referidos</div>
          </Link>
          <Link href="/conductor/perfil" className="text-center text-gray-400 hover:text-white transition">
            <div className="text-2xl">👤</div>
            <div className="text-xs mt-1">Perfil</div>
          </Link>
        </div>
      </nav>
    </div>
  );
}
