// ========================================
// 🇵🇪 QUICKRIDE PERÚ - PANEL PASAJERO
// "Viaja más barato, vive mejor"
// ========================================

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import dynamic from 'next/dynamic';
import { crearSolicitudViaje } from '@/app/actions/rides-actions';
import { calcularPrecioChino } from '@/app/actions/precio-chino';
import { formatPrice, calculateDistance, getGreeting, POPULAR_PLACES } from '@/lib/utils-imperio';

// Importar mapa dinámicamente (solo cliente)
const MapaViaje = dynamic(() => import('@/components/MapaViaje'), {
  ssr: false,
  loading: () => (
    <div className="h-64 bg-gray-800 rounded-2xl flex items-center justify-center">
      <div className="text-gray-400">Cargando mapa...</div>
    </div>
  ),
});

interface User {
  $id: string;
  name: string;
  phone: string;
  balance: number;
  totalRides: number;
}

interface Location {
  address: string;
  lat: number;
  lng: number;
}

interface PriceEstimate {
  precioFinal: number;
  comparativa: {
    uber: number;
    yango: number;
    taxi: number;
  };
  ahorro: number;
  mensaje: string;
  estrategia: string;
}

export default function PasajeroDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [origin, setOrigin] = useState<Location | null>(null);
  const [destination, setDestination] = useState<Location | null>(null);
  const [originInput, setOriginInput] = useState('');
  const [destinationInput, setDestinationInput] = useState('');
  const [priceEstimate, setPriceEstimate] = useState<PriceEstimate | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const [step, setStep] = useState<'origin' | 'destination' | 'confirm'>('origin');

  useEffect(() => {
    const stored = localStorage.getItem('quickride_user');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.role === 'driver') {
        router.push('/conductor');
        return;
      }
      setUser(parsed);
    } else {
      router.push('/login');
    }
  }, [router]);

  // Usar ubicación actual
  const usarUbicacionActual = () => {
    if (navigator.geolocation) {
      toast.loading('Obteniendo ubicación...', { id: 'location' });
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const loc = {
            address: 'Mi ubicación actual',
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          setOrigin(loc);
          setOriginInput(loc.address);
          setStep('destination');
          toast.success('¡Ubicación detectada!', { id: 'location' });
        },
        () => {
          toast.error('No se pudo obtener tu ubicación', { id: 'location' });
        }
      );
    }
  };

  // Seleccionar lugar popular
  const seleccionarLugar = (lugar: typeof POPULAR_PLACES[0], tipo: 'origin' | 'destination') => {
    const loc = { address: lugar.name, lat: lugar.lat, lng: lugar.lng };
    if (tipo === 'origin') {
      setOrigin(loc);
      setOriginInput(lugar.name);
      setStep('destination');
    } else {
      setDestination(loc);
      setDestinationInput(lugar.name);
      calcularPrecio(loc);
    }
  };

  // Calcular precio
  const calcularPrecio = async (dest: Location) => {
    if (!origin || !user) return;

    setIsCalculating(true);
    setStep('confirm');

    try {
      const distanciaMetros = calculateDistance(origin.lat, origin.lng, dest.lat, dest.lng);
      const distanciaKm = distanciaMetros / 1000;

      const now = new Date();
      const resultado = await calcularPrecioChino({
        origen: origin.address,
        destino: dest.address,
        distanciaKm,
        hora: now.toTimeString().slice(0, 5),
        diaSemana: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][now.getDay()],
        usuarioEsNuevo: user.totalRides === 0,
        esConductorNuevo: false,
      });

      setPriceEstimate(resultado);
    } catch {
      toast.error('Error calculando precio');
    } finally {
      setIsCalculating(false);
    }
  };

  // Solicitar viaje
  const solicitarViaje = async () => {
    if (!origin || !destination || !priceEstimate || !user) return;

    setIsRequesting(true);

    try {
      const distanciaMetros = calculateDistance(origin.lat, origin.lng, destination.lat, destination.lng);

      const result = await crearSolicitudViaje({
        passengerId: user.$id,
        origin,
        destination,
        distanceKm: distanciaMetros / 1000,
        durationMin: Math.round(distanciaMetros / 400), // ~24 km/h promedio Lima
      });

      if (result.success && result.ride) {
        toast.success('🚗 ¡Buscando conductor! Te avisamos al toque');
        router.push('/pasajero/viaje/' + result.ride.$id);
      } else {
        toast.error(result.error || 'Error al solicitar viaje');
      }
    } catch {
      toast.error('Error de conexión');
    } finally {
      setIsRequesting(false);
    }
  };

  // Reiniciar búsqueda
  const reiniciar = () => {
    setOrigin(null);
    setDestination(null);
    setOriginInput('');
    setDestinationInput('');
    setPriceEstimate(null);
    setStep('origin');
  };

  if (!user) {
    return (
      <div className="min-h-screen gradient-peru-dark flex items-center justify-center">
        <div className="text-7xl animate-float">🇵🇪</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-peru-dark text-white pb-28">
      {/* Header */}
      <header className="p-6 border-b border-white/10 bg-white/5">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-gray-400 text-sm">{getGreeting()}</p>
            <h1 className="text-2xl font-bold">{user.name}</h1>
          </div>
          <div className="text-right">
            <div className="text-xl font-bold text-green-400">{formatPrice(user.balance)}</div>
            <div className="text-xs text-gray-400">Saldo disponible</div>
          </div>
        </div>
      </header>

      <div className="p-6 space-y-6">
        {/* Paso 1: Origen */}
        {step === 'origin' && (
          <>
            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-3">
                📍 ¿Dónde estás?
              </label>
              <input
                type="text"
                placeholder="Ingresa tu ubicación"
                value={originInput}
                onChange={(e) => setOriginInput(e.target.value)}
                className="w-full p-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-500 focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>

            <button
              onClick={usarUbicacionActual}
              className="w-full p-4 bg-blue-600 hover:bg-blue-700 rounded-2xl font-bold flex items-center justify-center gap-3 transition"
            >
              <span className="text-xl">📍</span>
              <span>Usar mi ubicación actual</span>
            </button>

            <div>
              <p className="text-sm text-gray-400 mb-3 font-medium">Lugares populares:</p>
              <div className="grid grid-cols-2 gap-3">
                {POPULAR_PLACES.slice(0, 6).map((lugar) => (
                  <button
                    key={lugar.name}
                    onClick={() => seleccionarLugar(lugar, 'origin')}
                    className="p-4 bg-white/5 hover:bg-white/10 rounded-xl text-left text-sm font-medium transition border border-white/10"
                  >
                    {lugar.name}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Paso 2: Destino */}
        {step === 'destination' && (
          <>
            <div className="bg-white/5 p-4 rounded-2xl border border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <div className="flex-1">
                  <div className="text-xs text-gray-400">Origen</div>
                  <div className="font-medium">{origin?.address}</div>
                </div>
                <button onClick={reiniciar} className="text-gray-400 hover:text-white p-2 transition">
                  ✕
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-300 mb-3">
                🎯 ¿A dónde vas?
              </label>
              <input
                type="text"
                placeholder="Ingresa tu destino"
                value={destinationInput}
                onChange={(e) => setDestinationInput(e.target.value)}
                className="w-full p-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-gray-500 focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>

            <div>
              <p className="text-sm text-gray-400 mb-3 font-medium">Destinos populares:</p>
              <div className="grid grid-cols-2 gap-3">
                {POPULAR_PLACES.slice(0, 8).map((lugar) => (
                  <button
                    key={lugar.name}
                    onClick={() => seleccionarLugar(lugar, 'destination')}
                    className="p-4 bg-white/5 hover:bg-white/10 rounded-xl text-left text-sm font-medium transition border border-white/10"
                  >
                    {lugar.name}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Paso 3: Confirmar viaje */}
        {step === 'confirm' && (
          <>
            {/* Mapa */}
            {origin && destination && (
              <div className="rounded-2xl overflow-hidden">
                <MapaViaje origin={origin} destination={destination} />
              </div>
            )}

            {/* Ruta */}
            <div className="bg-white/5 p-5 rounded-2xl space-y-3 border border-white/10">
              <div className="flex items-start gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full mt-1.5"></div>
                <div>
                  <div className="text-xs text-gray-400">Origen</div>
                  <div className="font-medium">{origin?.address}</div>
                </div>
              </div>
              <div className="ml-1.5 border-l-2 border-dashed border-gray-600 h-4"></div>
              <div className="flex items-start gap-3">
                <div className="w-3 h-3 bg-red-500 rounded-full mt-1.5"></div>
                <div>
                  <div className="text-xs text-gray-400">Destino</div>
                  <div className="font-medium">{destination?.address}</div>
                </div>
              </div>
            </div>

            {/* Calculando precio */}
            {isCalculating && (
              <div className="bg-white/5 p-8 rounded-2xl text-center border border-white/10">
                <div className="text-5xl mb-4 animate-bounce">💰</div>
                <p className="text-gray-400 font-medium">Calculando mejor precio...</p>
              </div>
            )}

            {/* Precio calculado */}
            {priceEstimate && !isCalculating && (
              <>
                {/* Comparativa */}
                <div className="bg-white/5 p-5 rounded-2xl border border-white/10">
                  <p className="text-sm text-gray-400 mb-4 font-medium">Compara y ahorra:</p>
                  <div className="grid grid-cols-4 gap-2">
                    <div className="p-3 bg-white/5 rounded-xl text-center">
                      <div className="text-xs text-gray-400 mb-1">Uber</div>
                      <div className="font-bold line-through text-gray-500 text-sm">
                        {formatPrice(priceEstimate.comparativa.uber)}
                      </div>
                    </div>
                    <div className="p-3 bg-white/5 rounded-xl text-center">
                      <div className="text-xs text-gray-400 mb-1">Yango</div>
                      <div className="font-bold line-through text-gray-500 text-sm">
                        {formatPrice(priceEstimate.comparativa.yango)}
                      </div>
                    </div>
                    <div className="p-3 bg-white/5 rounded-xl text-center">
                      <div className="text-xs text-gray-400 mb-1">Taxi</div>
                      <div className="font-bold line-through text-gray-500 text-sm">
                        {formatPrice(priceEstimate.comparativa.taxi)}
                      </div>
                    </div>
                    <div className="p-3 gradient-peru rounded-xl text-center ring-2 ring-yellow-400">
                      <div className="text-xs text-yellow-200 mb-1">QuickRide</div>
                      <div className="font-bold text-yellow-300">
                        {formatPrice(priceEstimate.precioFinal)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ahorro */}
                <div className="bg-gradient-to-r from-green-900/50 to-emerald-900/50 p-5 rounded-2xl border border-green-500/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-green-300">Tu ahorro:</div>
                      <div className="text-3xl font-bold text-green-400">
                        {formatPrice(priceEstimate.ahorro)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-4xl">🇵🇪</div>
                      <div className="text-xs text-green-300 mt-1">{priceEstimate.mensaje}</div>
                    </div>
                  </div>
                </div>

                {/* Botón solicitar */}
                <button
                  onClick={solicitarViaje}
                  disabled={isRequesting}
                  className="w-full py-5 btn-peru text-xl disabled:opacity-50"
                >
                  {isRequesting ? (
                    <span className="flex items-center justify-center gap-3">
                      <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Solicitando...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      <span>🚗</span>
                      <span>Solicitar por {formatPrice(priceEstimate.precioFinal)}</span>
                    </span>
                  )}
                </button>

                {/* Cambiar ruta */}
                <button
                  onClick={reiniciar}
                  className="w-full py-3 border border-gray-600 rounded-xl text-gray-400 hover:text-white hover:border-gray-500 transition font-medium"
                >
                  Cambiar ruta
                </button>
              </>
            )}
          </>
        )}

        {/* Banner nuevo usuario */}
        {user.totalRides === 0 && step !== 'confirm' && (
          <div className="gradient-gold text-gray-900 p-5 rounded-2xl">
            <div className="flex items-center gap-4">
              <div className="text-3xl">🎁</div>
              <div>
                <div className="font-bold text-lg">¡Tu primer viaje!</div>
                <div className="text-sm opacity-80">50% de descuento adicional</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navegación inferior */}
      <nav className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-sm border-t border-white/10 p-4 safe-bottom">
        <div className="flex justify-around max-w-md mx-auto">
          <Link href="/pasajero" className="text-center text-red-400">
            <div className="text-2xl">🏠</div>
            <div className="text-xs font-medium mt-1">Inicio</div>
          </Link>
          <Link href="/pasajero/historial" className="text-center text-gray-400 hover:text-white transition">
            <div className="text-2xl">📋</div>
            <div className="text-xs mt-1">Historial</div>
          </Link>
          <Link href="/pasajero/referidos" className="text-center text-gray-400 hover:text-white transition">
            <div className="text-2xl">💰</div>
            <div className="text-xs mt-1">Referidos</div>
          </Link>
          <Link href="/pasajero/perfil" className="text-center text-gray-400 hover:text-white transition">
            <div className="text-2xl">👤</div>
            <div className="text-xs mt-1">Perfil</div>
          </Link>
        </div>
      </nav>
    </div>
  );
}
