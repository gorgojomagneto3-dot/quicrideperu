// ========================================
// 🇵🇪 QUICKRIDE PERÚ - REGISTRO
// "Estrategia mundial, corazón peruano"
// ========================================

'use client';

import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { registerUser, verifyReferralCode } from '@/app/actions/auth-actions';
import { validatePeruPhone } from '@/lib/utils-imperio';

function RegistroForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get('role') as 'passenger' | 'driver' | null;
  
  const [formData, setFormData] = useState({
    phone: '',
    name: '',
    role: defaultRole || 'passenger' as 'passenger' | 'driver',
    referralCode: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [referrerName, setReferrerName] = useState<string | null>(null);

  const handleReferralCheck = async () => {
    if (formData.referralCode.length >= 6) {
      const result = await verifyReferralCode(formData.referralCode);
      if (result.success) {
        setReferrerName(result.referrer || null);
        toast.success(`¡Código de ${result.referrer} válido! 🎉`);
      } else {
        setReferrerName(null);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validatePeruPhone(formData.phone)) {
      toast.error('Ingresa un número válido (9 dígitos que empiecen con 9)');
      return;
    }

    if (formData.name.trim().length < 2) {
      toast.error('Ingresa tu nombre, pata');
      return;
    }

    setIsLoading(true);

    try {
      const result = await registerUser({
        phone: formData.phone,
        name: formData.name,
        role: formData.role,
        referralCode: formData.referralCode || undefined,
      });

      if (result.success) {
        toast.success('🇵🇪 ¡Bienvenido a QuickRide Perú! Recibiste S/ 10 gratis');
        
        // Guardar usuario en localStorage
        localStorage.setItem('quickride_user', JSON.stringify(result.user));
        
        // Redirigir según rol
        if (formData.role === 'driver') {
          router.push('/conductor');
        } else {
          router.push('/pasajero');
        }
      } else {
        toast.error(result.error || 'Error al registrar');
      }
    } catch {
      toast.error('Error de conexión. Intenta de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-hero pb-12">
      <div className="container mx-auto p-6 max-w-lg">
        {/* Logo */}
        <div className="text-center mb-8 pt-8">
          <Link href="/" className="inline-block">
            <div className="text-6xl mb-4 animate-float">🇵🇪</div>
            <h1 className="text-3xl font-extrabold text-gray-900">QuickRide Perú</h1>
            <p className="text-gray-600">Por peruanos, para peruanos</p>
          </Link>
        </div>

        {/* Formulario */}
        <div className="card-peru p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Nombre */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                👤 ¿Cómo te llamas?
              </label>
              <input
                type="text"
                placeholder="Ej: Juan Pérez"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input-peru"
                required
                autoComplete="name"
              />
            </div>

            {/* Teléfono */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                📱 Tu WhatsApp (Perú)
              </label>
              <div className="flex">
                <div className="bg-gray-100 px-4 py-3.5 rounded-l-xl border-2 border-r-0 border-gray-200 text-gray-600 font-bold flex items-center gap-2">
                  <span>🇵🇪</span>
                  <span>+51</span>
                </div>
                <input
                  type="tel"
                  placeholder="987 654 321"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, '').slice(0, 9) })}
                  className="flex-1 p-3.5 border-2 border-l-0 border-gray-200 rounded-r-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 text-lg font-medium"
                  maxLength={9}
                  required
                  autoComplete="tel"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">Te contactaremos por WhatsApp</p>
            </div>

            {/* Selección de rol */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">
                🚀 ¿Qué quieres hacer?
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'passenger' })}
                  className={`p-5 border-2 rounded-2xl text-center transition-all ${
                    formData.role === 'passenger'
                      ? 'border-green-500 bg-green-50 ring-2 ring-green-200 shadow-lg'
                      : 'border-gray-200 hover:border-green-300 hover:bg-green-50/50'
                  }`}
                >
                  <div className="text-3xl mb-2">👤</div>
                  <div className="font-bold text-gray-900">Pasajero</div>
                  <div className="text-xs text-gray-600 mt-1">Viaja 50% más barato</div>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'driver' })}
                  className={`p-5 border-2 rounded-2xl text-center transition-all ${
                    formData.role === 'driver'
                      ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-200 shadow-lg'
                      : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50/50'
                  }`}
                >
                  <div className="text-3xl mb-2">🚗</div>
                  <div className="font-bold text-gray-900">Conductor</div>
                  <div className="text-xs text-gray-600 mt-1">Gana más, sin comisiones</div>
                </button>
              </div>
            </div>

            {/* Código de referido */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                🎁 Código de Referido (opcional)
              </label>
              <input
                type="text"
                placeholder="Ej: QR-ABC123"
                value={formData.referralCode}
                onChange={(e) => setFormData({ ...formData, referralCode: e.target.value.toUpperCase() })}
                onBlur={handleReferralCheck}
                className="input-peru"
              />
              {referrerName && (
                <p className="text-sm text-green-600 mt-2 font-medium flex items-center gap-2">
                  <span>✅</span>
                  <span>Referido por: {referrerName}</span>
                </p>
              )}
            </div>

            {/* Bono de bienvenida */}
            <div className="gradient-gold text-gray-900 p-5 rounded-2xl">
              <div className="flex items-center gap-4">
                <div className="text-3xl">🎁</div>
                <div>
                  <div className="font-bold text-lg">¡REGALO DE BIENVENIDA!</div>
                  <div className="text-sm">S/ 10 gratis en tu primer viaje</div>
                </div>
              </div>
            </div>

            {/* Bono conductor */}
            {formData.role === 'driver' && (
              <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-5 rounded-2xl">
                <div className="flex items-center gap-4">
                  <div className="text-3xl">🚗</div>
                  <div>
                    <div className="font-bold text-lg">¡BONO CONDUCTOR!</div>
                    <div className="text-sm opacity-90">0% comisión durante 30 días completos</div>
                  </div>
                </div>
              </div>
            )}

            {/* Botón registro */}
            <button
              type="submit"
              disabled={isLoading || formData.phone.length !== 9 || formData.name.length < 2}
              className="w-full btn-peru !py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-3">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Registrando...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <span>🇵🇪</span>
                  <span>¡Empezar a ganar!</span>
                </span>
              )}
            </button>

            {/* Ya tengo cuenta */}
            <div className="text-center pt-2">
              <Link href="/login" className="text-gray-600 font-medium hover:text-red-600 transition">
                ¿Ya tienes cuenta? <span className="font-bold">Inicia sesión</span>
              </Link>
            </div>
          </form>
        </div>

        {/* Beneficios */}
        <div className="mt-8 text-center text-sm text-gray-600 space-y-2">
          <p className="flex items-center justify-center gap-2">
            <span className="text-green-500">✅</span>
            <span>Precios 50% más bajos que Uber</span>
          </p>
          <p className="flex items-center justify-center gap-2">
            <span className="text-green-500">✅</span>
            <span>0% comisión primer mes (conductores)</span>
          </p>
          <p className="flex items-center justify-center gap-2">
            <span className="text-green-500">✅</span>
            <span>Soporte 24/7: WhatsApp +51 944 507 095</span>
          </p>
        </div>

        {/* Volver */}
        <div className="mt-8 text-center">
          <Link href="/" className="text-gray-500 hover:text-gray-700 transition flex items-center justify-center gap-2">
            <span>←</span>
            <span>Volver al inicio</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RegistroPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen gradient-hero flex items-center justify-center">
        <div className="text-center">
          <div className="text-7xl mb-4 animate-float">🇵🇪</div>
          <p className="text-gray-600 font-medium">Cargando...</p>
        </div>
      </div>
    }>
      <RegistroForm />
    </Suspense>
  );
}
