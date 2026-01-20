// ========================================
// 🐉 PANEL CEO - CONTROL TOTAL DEL IMPERIO
// ========================================

'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { useRealtimePayments } from '@/lib/realtime-imperio';
import { 
  obtenerPagosPendientes, 
  verificarPago, 
  obtenerMetricasPagos,
  obtenerReferidosPendientes,
  pagarBonosReferidos 
} from '@/app/actions/payments-actions';
import { formatPrice, copyToClipboard } from '@/lib/utils-imperio';
import { YAPE_CEO, WHATSAPP_CEO } from '@/lib/appwrite-imperio';

interface User {
  $id: string;
  name: string;
  role: string;
}

interface Payment {
  $id: string;
  userId: string;
  userName?: string;
  userPhone?: string;
  userRole?: string;
  amount: number;
  type: string;
  status: string;
  createdAt: string;
}

interface Metrics {
  totalRecargas: number;
  totalBonos: number;
  cantidadTransacciones: number;
  pendientesVerificar: number;
}

export default function PanelCEO() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'pagos' | 'referidos' | 'drivers'>('dashboard');
  const [pagosPendientes, setPagosPendientes] = useState<Payment[]>([]);
  const [referidosPendientes, setReferidosPendientes] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<Metrics>({
    totalRecargas: 0,
    totalBonos: 0,
    cantidadTransacciones: 0,
    pendientesVerificar: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  // Verificar acceso CEO
  useEffect(() => {
    const stored = localStorage.getItem('quickride_user');
    if (stored) {
      const parsed = JSON.parse(stored);
      // TODO: En producción, verificar rol CEO en servidor
      // Por ahora, permitimos acceso para demo
      setUser(parsed);
    } else {
      router.push('/login');
    }
  }, [router]);

  // Cargar datos iniciales
  const cargarDatos = useCallback(async () => {
    setIsLoading(true);
    try {
      const [pagosResult, metricasResult, referidosResult] = await Promise.all([
        obtenerPagosPendientes(),
        obtenerMetricasPagos(),
        obtenerReferidosPendientes(),
      ]);

      if (pagosResult.success) {
        setPagosPendientes(pagosResult.payments as Payment[]);
      }
      if (metricasResult.success && metricasResult.metrics) {
        setMetrics(metricasResult.metrics);
      }
      if (referidosResult.success) {
        setReferidosPendientes(referidosResult.referrals as any[]);
      }
    } catch (error) {
      console.error('Error cargando datos:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      cargarDatos();
      // Actualizar cada 30 segundos
      const interval = setInterval(cargarDatos, 30000);
      return () => clearInterval(interval);
    }
  }, [user, cargarDatos]);

  // Manejar nuevo pago en tiempo real
  const handleNewPayment = useCallback((payment: Payment) => {
    setPagosPendientes(prev => [payment, ...prev]);
    setMetrics(prev => ({
      ...prev,
      pendientesVerificar: prev.pendientesVerificar + 1,
    }));
    toast('💰 Nueva solicitud de recarga', { icon: '🔔' });
  }, []);

  useRealtimePayments(handleNewPayment);

  // Verificar pago
  const handleVerificarPago = async (paymentId: string, aprobado: boolean) => {
    if (!user) return;

    try {
      const result = await verificarPago(paymentId, user.$id, aprobado);
      if (result.success) {
        toast.success(aprobado ? '✅ Pago verificado' : '❌ Pago rechazado');
        setPagosPendientes(prev => prev.filter(p => p.$id !== paymentId));
        setMetrics(prev => ({
          ...prev,
          pendientesVerificar: prev.pendientesVerificar - 1,
          totalRecargas: aprobado ? prev.totalRecargas + (result.credited || 0) : prev.totalRecargas,
        }));
      }
    } catch (error) {
      toast.error('Error procesando pago');
    }
  };

  // Pagar bonos de referidos
  const handlePagarBonos = async () => {
    if (!user || referidosPendientes.length === 0) return;

    try {
      const ids = referidosPendientes.map(r => r.$id);
      const result = await pagarBonosReferidos(ids, user.$id);
      if (result.success) {
        toast.success(`✅ ${ids.length} bonos pagados`);
        setReferidosPendientes([]);
      }
    } catch (error) {
      toast.error('Error pagando bonos');
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-6xl animate-pulse">🐉</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Banner CEO */}
      <header className="bg-gradient-to-r from-red-900 to-yellow-900 p-6">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold">皇帝控制面板</h1>
              <p className="text-yellow-300">Panel de Control CEO - QuickRide Imperio</p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <div className="bg-black/30 px-4 py-2 rounded-lg">
                  <div className="text-xs text-gray-400">Yape CEO:</div>
                  <div className="text-lg font-bold font-mono">{YAPE_CEO}</div>
                </div>
                <div className="bg-black/30 px-4 py-2 rounded-lg">
                  <div className="text-xs text-gray-400">WhatsApp:</div>
                  <div className="text-lg font-bold">+{WHATSAPP_CEO}</div>
                </div>
                <button
                  onClick={() => {
                    copyToClipboard(YAPE_CEO);
                    toast.success('Número copiado');
                  }}
                  className="bg-green-600 px-4 py-2 rounded-lg text-sm font-bold hover:bg-green-700"
                >
                  📋 Copiar Yape
                </button>
              </div>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold text-yellow-400">
                {formatPrice(metrics.totalRecargas)}
              </div>
              <div className="text-yellow-300">Recargas Hoy</div>
            </div>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="border-b border-gray-800">
        <div className="container mx-auto px-6">
          <div className="flex gap-1 overflow-x-auto">
            {[
              { id: 'dashboard', label: '📊 Dashboard', icon: '📊' },
              { id: 'pagos', label: '💰 Pagos', count: metrics.pendientesVerificar },
              { id: 'referidos', label: '👥 Referidos', count: referidosPendientes.length },
              { id: 'drivers', label: '🚗 Conductores' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-3 font-medium whitespace-nowrap transition ${
                  activeTab === tab.id
                    ? 'text-yellow-400 border-b-2 border-yellow-400'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab.label}
                {tab.count !== undefined && tab.count > 0 && (
                  <span className="ml-2 bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto p-6">
        {/* Tab: Dashboard */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            {/* Métricas principales */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Recargas Hoy', value: formatPrice(metrics.totalRecargas), icon: '💰', color: 'text-green-400' },
                { label: 'Bonos Pagados', value: formatPrice(metrics.totalBonos), icon: '🎁', color: 'text-yellow-400' },
                { label: 'Transacciones', value: metrics.cantidadTransacciones, icon: '📈', color: 'text-blue-400' },
                { label: 'Pendientes', value: metrics.pendientesVerificar, icon: '⏳', color: 'text-orange-400' },
              ].map((metrica, idx) => (
                <div key={idx} className="bg-gray-800 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">{metrica.icon}</div>
                    <div>
                      <div className={`text-xl font-bold ${metrica.color}`}>{metrica.value}</div>
                      <div className="text-sm text-gray-400">{metrica.label}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Acciones rápidas */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                onClick={() => setActiveTab('pagos')}
                className="bg-gradient-to-r from-green-700 to-green-800 p-6 rounded-xl text-center hover:opacity-90 transition"
              >
                <div className="text-3xl mb-2">💸</div>
                <div className="font-bold">Verificar Pagos</div>
                <div className="text-sm text-gray-300">
                  {metrics.pendientesVerificar} pendientes
                </div>
              </button>

              <button
                onClick={handlePagarBonos}
                disabled={referidosPendientes.length === 0}
                className="bg-gradient-to-r from-yellow-700 to-orange-700 p-6 rounded-xl text-center hover:opacity-90 transition disabled:opacity-50"
              >
                <div className="text-3xl mb-2">🎁</div>
                <div className="font-bold">Pagar Bonos Referidos</div>
                <div className="text-sm text-gray-300">
                  {referidosPendientes.length} pendientes
                </div>
              </button>

              <button
                onClick={cargarDatos}
                className="bg-gradient-to-r from-blue-700 to-indigo-700 p-6 rounded-xl text-center hover:opacity-90 transition"
              >
                <div className="text-3xl mb-2">🔄</div>
                <div className="font-bold">Actualizar Datos</div>
                <div className="text-sm text-gray-300">Refrescar métricas</div>
              </button>
            </div>

            {/* Instrucciones QR */}
            <div className="bg-gray-800 rounded-xl p-6">
              <h3 className="text-xl font-bold mb-4">🚗 Instrucciones para Flotas</h3>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-green-900/30 p-4 rounded-lg">
                  <h4 className="font-bold text-green-400 mb-3">Para Taxistas:</h4>
                  <ol className="space-y-2 text-sm text-gray-300">
                    <li>1. Envía S/ 50 al Yape <span className="font-mono text-green-400">{YAPE_CEO}</span></li>
                    <li>2. Envía captura al WhatsApp +{WHATSAPP_CEO}</li>
                    <li>3. Recibe S/ 70 de saldo (S/ 50 + S/ 20 bono)</li>
                    <li>4. Comienza a aceptar viajes YA</li>
                  </ol>
                </div>
                <div className="bg-yellow-900/30 p-4 rounded-lg">
                  <h4 className="font-bold text-yellow-400 mb-3">💰 Bonos Activos:</h4>
                  <ul className="space-y-2 text-sm text-gray-300">
                    <li>✅ Primera recarga: +20% extra</li>
                    <li>✅ Primeros 100 conductores: 0% comisión 30 días</li>
                    <li>✅ Referido nivel 1: S/ 10</li>
                    <li>✅ Referido nivel 2: S/ 5</li>
                    <li>✅ Referido nivel 3: S/ 2</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Pagos */}
        {activeTab === 'pagos' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">💰 Pagos Pendientes de Verificar</h2>
              <button
                onClick={cargarDatos}
                className="px-4 py-2 bg-gray-700 rounded-lg text-sm hover:bg-gray-600"
              >
                🔄 Actualizar
              </button>
            </div>

            {isLoading ? (
              <div className="text-center py-12 text-gray-400">Cargando...</div>
            ) : pagosPendientes.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-4">✅</div>
                <p className="text-gray-400">No hay pagos pendientes</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pagosPendientes.map((pago) => (
                  <div key={pago.$id} className="bg-gray-800 rounded-xl p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <div className="font-bold">{pago.userName || 'Usuario'}</div>
                        <div className="text-sm text-gray-400">
                          📱 {pago.userPhone} | {pago.userRole === 'driver' ? '🚗 Conductor' : '👤 Pasajero'}
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(pago.createdAt).toLocaleString('es-PE')}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-yellow-400">
                          {formatPrice(pago.amount)}
                        </div>
                        <div className="text-sm text-gray-400">{pago.type}</div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => handleVerificarPago(pago.$id, true)}
                        className="flex-1 bg-green-600 hover:bg-green-700 py-2 rounded-lg font-bold transition"
                      >
                        ✅ Aprobar
                      </button>
                      <button
                        onClick={() => handleVerificarPago(pago.$id, false)}
                        className="flex-1 bg-red-600 hover:bg-red-700 py-2 rounded-lg font-bold transition"
                      >
                        ❌ Rechazar
                      </button>
                      <a
                        href={`https://wa.me/${pago.userPhone?.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noopener"
                        className="px-4 bg-gray-700 hover:bg-gray-600 py-2 rounded-lg transition"
                      >
                        📱
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Referidos */}
        {activeTab === 'referidos' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">👥 Bonos de Referidos Pendientes</h2>
              {referidosPendientes.length > 0 && (
                <button
                  onClick={handlePagarBonos}
                  className="px-4 py-2 bg-yellow-600 rounded-lg font-bold hover:bg-yellow-700"
                >
                  💰 Pagar Todos ({referidosPendientes.length})
                </button>
              )}
            </div>

            {referidosPendientes.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-4">✅</div>
                <p className="text-gray-400">No hay bonos pendientes</p>
              </div>
            ) : (
              <div className="space-y-3">
                {referidosPendientes.map((ref) => (
                  <div key={ref.$id} className="bg-gray-800 rounded-xl p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="font-bold">Referido Nivel {ref.level}</div>
                        <div className="text-sm text-gray-400">
                          {new Date(ref.createdAt).toLocaleString('es-PE')}
                        </div>
                      </div>
                      <div className="text-xl font-bold text-yellow-400">
                        {formatPrice(ref.bonus)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab: Conductores */}
        {activeTab === 'drivers' && (
          <div className="space-y-4">
            <h2 className="text-xl font-bold">🚗 Gestión de Conductores</h2>
            <div className="bg-gray-800 rounded-xl p-6 text-center">
              <div className="text-4xl mb-4">🚧</div>
              <p className="text-gray-400">Módulo en desarrollo</p>
              <p className="text-sm text-gray-500 mt-2">
                Aquí podrás ver todos los conductores, sus ganancias, 
                viajes realizados y gestionar sus cuentas.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
