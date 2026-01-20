// ========================================
// 🇵🇪 QUICKRIDE PERÚ - SISTEMA DE REFERIDOS CONDUCTOR
// "Gana plata recomendando a tus patas"
// ========================================

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { copyToClipboard } from '@/lib/utils-imperio';

interface User {
  $id: string;
  name: string;
  referralCode: string;
  balance: number;
}

export default function ReferidosConductorPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('quickride_user');
    if (stored) {
      setUser(JSON.parse(stored));
    } else {
      router.push('/login');
    }
  }, [router]);

  const niveles = [
    { nivel: 1, recompensa: 'S/ 10', desc: 'Por cada amigo directo', emoji: '👤', color: 'from-yellow-500 to-orange-500' },
    { nivel: 2, recompensa: 'S/ 5', desc: 'Amigo de tu amigo', emoji: '👥', color: 'from-orange-500 to-red-500' },
    { nivel: 3, recompensa: 'S/ 2', desc: 'Tercer nivel', emoji: '🔗', color: 'from-red-500 to-pink-500' },
  ];

  const handleCopiarCodigo = () => {
    if (user?.referralCode) {
      copyToClipboard(user.referralCode);
      toast.success('¡Código copiado, causa!');
    }
  };

  const handleCompartirWhatsApp = () => {
    if (user?.referralCode) {
      const mensaje = `🇵🇪 ¡Únete a QuickRide Perú!\n\n✅ Precios 50% más bajos que Uber\n✅ S/ 10 GRATIS de bienvenida\n✅ 0% comisión el primer mes\n\n¡Es de peruanos para peruanos!\n\nUsa mi código: ${user.referralCode}\n\n👉 Regístrate: https://quickride.pe/registro?ref=${user.referralCode}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(mensaje)}`, '_blank');
    }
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
        <Link href="/conductor" className="text-gray-400 hover:text-white mb-4 inline-flex items-center gap-2 transition">
          <span>←</span>
          <span>Volver</span>
        </Link>
        <div className="text-center mt-4">
          <div className="text-5xl mb-3">💰</div>
          <h1 className="text-3xl font-bold">Sistema de Referidos</h1>
          <p className="text-gray-400 mt-1">Gana plata recomendando a tus patas</p>
        </div>
      </header>

      <div className="px-6 py-6 space-y-6">
        {/* Pirámide visual mejorada */}
        <div className="bg-white/5 rounded-3xl p-6 border border-white/10">
          <div className="flex flex-col items-center py-4">
            {/* Tú */}
            <div className="w-16 h-16 gradient-peru rounded-full flex items-center justify-center text-2xl mb-2 ring-4 ring-yellow-400 shadow-lg">
              🇵🇪
            </div>
            <div className="text-sm text-gray-400 mb-6 font-medium">TÚ</div>
            
            {/* Nivel 1 */}
            <div className="flex justify-center gap-4 mb-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center font-bold shadow-lg">
                  👤
                </div>
              ))}
            </div>
            <div className="text-sm text-yellow-400 mb-6 font-medium">Nivel 1 → S/ 10 c/u</div>
            
            {/* Nivel 2 */}
            <div className="flex justify-center gap-3 mb-2">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="w-9 h-9 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center text-sm shadow-lg">
                  👤
                </div>
              ))}
            </div>
            <div className="text-sm text-orange-400 mb-6 font-medium">Nivel 2 → S/ 5 c/u</div>

            {/* Nivel 3 */}
            <div className="flex justify-center gap-1.5 flex-wrap max-w-xs">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="w-5 h-5 bg-gradient-to-br from-red-500 to-pink-500 rounded-full shadow-lg"></div>
              ))}
            </div>
            <div className="text-sm text-red-400 mt-2 font-medium">Nivel 3 → S/ 2 c/u</div>
          </div>
        </div>

        {/* Niveles de ganancia */}
        <div className="space-y-3">
          {niveles.map((nivel) => (
            <div 
              key={nivel.nivel} 
              className={`bg-gradient-to-r ${nivel.color} p-5 rounded-2xl shadow-lg`}
            >
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="text-3xl">{nivel.emoji}</div>
                  <div>
                    <div className="font-bold text-lg">Nivel {nivel.nivel}</div>
                    <div className="text-sm text-white/80">{nivel.desc}</div>
                  </div>
                </div>
                <div className="text-3xl font-bold">{nivel.recompensa}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Código personal */}
        <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
          <div className="text-center mb-5">
            <div className="text-sm text-gray-400 mb-2">Tu código único:</div>
            <div className="text-4xl font-bold font-mono text-yellow-400 tracking-wider">
              {user.referralCode}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleCopiarCodigo}
              className="bg-white text-gray-900 py-4 rounded-xl font-bold hover:bg-gray-100 transition flex items-center justify-center gap-2"
            >
              <span>📋</span>
              <span>Copiar</span>
            </button>
            <button
              onClick={handleCompartirWhatsApp}
              className="btn-yape !py-4 flex items-center justify-center gap-2"
            >
              <span>📱</span>
              <span>WhatsApp</span>
            </button>
          </div>
        </div>

        {/* Ejemplo de ganancias */}
        <div className="p-5 gradient-gold rounded-2xl text-gray-900">
          <div className="text-sm mb-4">
            💡 <strong>Ejemplo real:</strong> Si refieres 5 amigos y cada uno refiere 3 más:
          </div>
          <div className="grid grid-cols-3 gap-3 text-center mb-4">
            <div className="p-3 bg-black/10 rounded-xl">
              <div className="text-2xl font-bold">S/ 50</div>
              <div className="text-xs opacity-70">5 × S/ 10</div>
              <div className="text-xs font-medium mt-1">Nivel 1</div>
            </div>
            <div className="p-3 bg-black/10 rounded-xl">
              <div className="text-2xl font-bold">S/ 75</div>
              <div className="text-xs opacity-70">15 × S/ 5</div>
              <div className="text-xs font-medium mt-1">Nivel 2</div>
            </div>
            <div className="p-3 bg-black/10 rounded-xl">
              <div className="text-2xl font-bold">S/ 90</div>
              <div className="text-xs opacity-70">45 × S/ 2</div>
              <div className="text-xs font-medium mt-1">Nivel 3</div>
            </div>
          </div>
          <div className="text-center">
            <span className="text-3xl font-extrabold">TOTAL: S/ 215</span>
            <p className="text-sm opacity-80 mt-1">¡Solo por compartir tu código, causa!</p>
          </div>
        </div>

        {/* Tips para compartir */}
        <div className="bg-white/5 p-5 rounded-2xl border border-white/10">
          <h3 className="font-bold mb-4 text-lg flex items-center gap-2">
            <span>🎯</span>
            <span>Tips para ganar más:</span>
          </h3>
          <ul className="space-y-3 text-gray-300">
            <li className="flex items-start gap-3">
              <span className="text-green-400 mt-0.5">✓</span>
              <span>Comparte en grupos de taxistas y conductores de WhatsApp</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-green-400 mt-0.5">✓</span>
              <span>Publica en tu estado de WhatsApp con tu código</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-green-400 mt-0.5">✓</span>
              <span>Menciona el 0% de comisión el primer mes</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-green-400 mt-0.5">✓</span>
              <span>Explica que ganan más que en Uber/Yango</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-green-400 mt-0.5">✓</span>
              <span>Di que es hecho por peruanos, para peruanos 🇵🇪</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Navegación inferior */}
      <nav className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-sm border-t border-white/10 p-4 safe-bottom">
        <div className="flex justify-around max-w-md mx-auto">
          <Link href="/conductor" className="text-center text-gray-400 hover:text-white transition">
            <div className="text-2xl">🏠</div>
            <div className="text-xs mt-1">Inicio</div>
          </Link>
          <Link href="/conductor/historial" className="text-center text-gray-400 hover:text-white transition">
            <div className="text-2xl">📋</div>
            <div className="text-xs mt-1">Historial</div>
          </Link>
          <Link href="/conductor/referidos" className="text-center text-yellow-400">
            <div className="text-2xl">💰</div>
            <div className="text-xs font-medium mt-1">Referidos</div>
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
