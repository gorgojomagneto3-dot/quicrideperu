// ========================================
// 🇵🇪 QUICKRIDE PERÚ - LOGIN
// "Estrategia mundial, corazón peruano"
// ========================================

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { loginWithPhone } from '@/app/actions/auth-actions';
import { validatePeruPhone } from '@/lib/utils-imperio';

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validatePeruPhone(phone)) {
      toast.error('Ingresa un número válido (9 dígitos que empiecen con 9)');
      return;
    }

    setIsLoading(true);

    try {
      const result = await loginWithPhone(phone);

      if (result.success && result.user) {
        toast.success(`¡Bienvenido de vuelta, ${result.user.name}! 🇵🇪`);
        
        // Guardar usuario en localStorage
        localStorage.setItem('quickride_user', JSON.stringify(result.user));
        
        // Redirigir según rol
        if (result.user.role === 'driver') {
          router.push('/conductor');
        } else if (result.user.role === 'ceo') {
          router.push('/ceo');
        } else {
          router.push('/pasajero');
        }
      } else if (result.needsRegister) {
        toast.error('No encontramos tu cuenta. ¡Regístrate, es gratis!');
        router.push('/registro');
      } else {
        toast.error(result.error || 'Error al iniciar sesión');
      }
    } catch {
      toast.error('Error de conexión. Intenta de nuevo, pata.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-peru-dark flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="text-7xl mb-4 animate-float">🇵🇪</div>
          <h1 className="text-4xl font-extrabold text-white mb-2">QuickRide Perú</h1>
          <p className="text-gray-400">Inicia sesión para continuar</p>
        </div>

        {/* Formulario */}
        <div className="bg-white/5 backdrop-blur-sm rounded-3xl p-8 border border-white/10 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Teléfono */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-3">
                📱 Tu número de WhatsApp
              </label>
              <div className="flex">
                <div className="bg-gray-800 px-5 py-4 rounded-l-xl border border-r-0 border-gray-700 text-gray-400 font-bold flex items-center gap-2">
                  <span>🇵🇪</span>
                  <span>+51</span>
                </div>
                <input
                  type="tel"
                  placeholder="987 654 321"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))}
                  className="flex-1 p-4 bg-gray-800 border border-gray-700 text-white text-lg rounded-r-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 placeholder-gray-500 font-medium"
                  maxLength={9}
                  required
                  autoComplete="tel"
                />
              </div>
            </div>

            {/* Botón login */}
            <button
              type="submit"
              disabled={isLoading || phone.length !== 9}
              className="w-full btn-peru !py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-3">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Verificando...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <span>Entrar</span>
                  <span>→</span>
                </span>
              )}
            </button>

            {/* Separador */}
            <div className="flex items-center gap-4">
              <div className="flex-1 border-t border-gray-700"></div>
              <span className="text-gray-500 text-sm">o</span>
              <div className="flex-1 border-t border-gray-700"></div>
            </div>

            {/* Registrarse */}
            <Link
              href="/registro"
              className="block w-full py-4 border-2 border-gray-600 text-gray-300 rounded-xl font-bold text-center hover:border-yellow-500 hover:text-yellow-400 hover:bg-yellow-500/5 transition-all"
            >
              <span className="flex items-center justify-center gap-2">
                <span>🎁</span>
                <span>¿Nuevo? ¡Regístrate y gana S/ 10!</span>
              </span>
            </Link>
          </form>
        </div>

        {/* Soporte */}
        <div className="mt-10 text-center">
          <p className="text-gray-500 mb-3">¿Problemas para entrar?</p>
          <a
            href="https://wa.me/51944507095?text=Hola,%20necesito%20ayuda%20para%20iniciar%20sesión%20en%20QuickRide%20Perú"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-2 text-green-400 hover:text-green-300 font-medium transition"
          >
            <span className="text-xl">💬</span>
            <span>WhatsApp: +51 944 507 095</span>
          </a>
        </div>

        {/* Volver */}
        <div className="mt-8 text-center">
          <Link href="/" className="text-gray-500 hover:text-white transition flex items-center justify-center gap-2">
            <span>←</span>
            <span>Volver al inicio</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
