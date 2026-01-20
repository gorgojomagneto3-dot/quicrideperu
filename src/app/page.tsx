// ========================================
// 🇵🇪 QUICKRIDE PERÚ - LANDING PAGE
// "Estrategia mundial, corazón peruano"
// ========================================

import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen gradient-hero">
      {/* ========================================
          HEADER / NAVEGACIÓN
      ======================================== */}
      <header className="sticky top-0 z-50 glass border-b border-white/10">
        <div className="container mx-auto px-6 py-4">
          <nav className="flex justify-between items-center">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="text-3xl">🇵🇪</div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">QuickRide Perú</h1>
                <p className="text-xs text-gray-500">Por peruanos, para peruanos</p>
              </div>
            </div>

            {/* Nav Links */}
            <div className="hidden md:flex items-center gap-6">
              <a href="#precios" className="text-gray-600 hover:text-gray-900 font-medium transition">
                Precios
              </a>
              <a href="#conductores" className="text-gray-600 hover:text-gray-900 font-medium transition">
                Conductores
              </a>
              <a href="#referidos" className="text-gray-600 hover:text-gray-900 font-medium transition">
                Gana Dinero
              </a>
            </div>

            {/* CTAs */}
            <div className="flex items-center gap-3">
              <Link 
                href="/login"
                className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium transition hidden sm:block"
              >
                Entrar
              </Link>
              <Link 
                href="/registro"
                className="btn-peru text-sm !py-2.5 !px-5"
              >
                ¡Únete Gratis!
              </Link>
            </div>
          </nav>
        </div>
      </header>

      {/* ========================================
          HERO SECTION
      ======================================== */}
      <section className="container mx-auto px-6 pt-16 pb-24">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 badge-peru mb-8 animate-slide-up">
            <span>🚗</span>
            <span>La revolución del transporte limeño</span>
          </div>

          {/* Título principal */}
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-gray-900 mb-6 animate-slide-up animate-delay-100">
            Viaja{' '}
            <span className="text-gradient-peru">50% más barato</span>
            <br />
            que Uber y Yango
          </h2>

          {/* Subtítulo */}
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto animate-slide-up animate-delay-200">
            Somos peruanos aplicando las mejores estrategias del mundo para beneficiar a nuestro pueblo. 
            <span className="block mt-2 font-semibold text-gray-800">
              ¡0% comisión para conductores el primer mes!
            </span>
          </p>

          {/* CTAs principales */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12 animate-slide-up animate-delay-300">
            <Link 
              href="/registro?role=passenger"
              className="btn-peru text-lg flex items-center justify-center gap-3 group"
            >
              <span className="text-2xl group-hover:scale-110 transition">👤</span>
              <span>Quiero Viajar Barato</span>
            </Link>
            <Link 
              href="/registro?role=driver"
              className="bg-gray-900 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-black transition flex items-center justify-center gap-3 shadow-lg group"
            >
              <span className="text-2xl group-hover:scale-110 transition">🚗</span>
              <span>Quiero Ser Conductor</span>
            </Link>
          </div>

          {/* Stats rápidos */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto animate-slide-up animate-delay-400">
            {[
              { value: 'S/ 10', label: 'Bono Bienvenida', icon: '🎁' },
              { value: '0%', label: 'Comisión Mes 1', icon: '💰' },
              { value: '24/7', label: 'Soporte WhatsApp', icon: '📱' },
              { value: '50%', label: 'Ahorro Promedio', icon: '🔥' },
            ].map((stat, idx) => (
              <div key={idx} className="card-peru p-5 text-center">
                <div className="text-2xl mb-2">{stat.icon}</div>
                <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
                <div className="text-sm text-gray-500">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ========================================
          COMPARATIVA DE PRECIOS
      ======================================== */}
      <section id="precios" className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              💰 Compara y Ahorra
            </h3>
            <p className="text-gray-600 max-w-xl mx-auto">
              Misma ruta, mismo servicio, MEJOR precio. Así de simple.
            </p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              { app: 'Uber', price: 'S/ 15', icon: '🚗', bg: 'bg-gray-100', textColor: 'text-gray-400', highlight: false },
              { app: 'Yango', price: 'S/ 12', icon: '🚙', bg: 'bg-gray-100', textColor: 'text-gray-400', highlight: false },
              { app: 'Taxi Calle', price: 'S/ 18', icon: '🚕', bg: 'bg-gray-100', textColor: 'text-gray-400', highlight: false },
              { app: 'QuickRide 🇵🇪', price: 'S/ 7', icon: '⚡', bg: 'gradient-peru', textColor: 'text-white', highlight: true },
            ].map((item, idx) => (
              <div 
                key={idx} 
                className={`${item.bg} rounded-2xl p-6 text-center transition-all ${
                  item.highlight 
                    ? 'ring-4 ring-yellow-400 scale-105 shadow-xl' 
                    : 'hover:scale-102'
                }`}
              >
                <div className="text-3xl mb-3">{item.icon}</div>
                <div className={`text-lg font-bold ${item.highlight ? 'text-white' : 'text-gray-600'} mb-2`}>
                  {item.app}
                </div>
                <div className={`text-4xl font-extrabold ${item.highlight ? 'text-yellow-300' : 'text-gray-900 line-through opacity-60'}`}>
                  {item.price}
                </div>
                <div className={`text-sm mt-2 ${item.highlight ? 'text-white/90' : 'text-gray-500'}`}>
                  {item.highlight ? '¡Precio peruano!' : 'Precio promedio'}
                </div>
              </div>
            ))}
          </div>

          <p className="text-center text-gray-400 mt-8 text-sm">
            * Ruta ejemplo: Miraflores → San Isidro (3 km)
          </p>
        </div>
      </section>

      {/* ========================================
          PARA CONDUCTORES
      ======================================== */}
      <section id="conductores" className="py-20 gradient-peru-dark text-white pattern-inca">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h3 className="text-3xl md:text-4xl font-bold mb-4">
              🚗 ¿Eres Conductor? ¡Únete a la Revolución!
            </h3>
            <p className="text-gray-300 max-w-xl mx-auto">
              Deja de regalar tu esfuerzo. Con QuickRide ganas más y trabajas mejor.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Competencia */}
            <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10">
              <h4 className="text-xl font-bold mb-6 flex items-center gap-3">
                <span className="text-2xl">❌</span>
                Uber / Yango te cobran:
              </h4>
              <ul className="space-y-4 text-gray-300">
                {[
                  '25-30% de comisión SIEMPRE',
                  'Pagos demorados 1-2 semanas',
                  'Soporte automatizado (robots)',
                  'Precios impuestos sin negociar',
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3">
                    <span className="text-red-400 text-xl">✕</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            {/* QuickRide */}
            <div className="bg-gradient-to-br from-green-900/50 to-emerald-900/50 rounded-2xl p-8 border-2 border-green-500/50 ring-2 ring-green-500/20">
              <h4 className="text-xl font-bold mb-6 flex items-center gap-3">
                <span className="text-2xl">✅</span>
                QuickRide Perú te ofrece:
              </h4>
              <ul className="space-y-4">
                {[
                  { text: '0% comisión', sub: 'primer mes completo', bold: true },
                  { text: 'Cobro instantáneo', sub: 'directo a tu Yape', bold: false },
                  { text: 'WhatsApp directo', sub: 'con el dueño (persona real)', bold: false },
                  { text: 'Sistema de referidos', sub: 'gana por cada amigo', bold: false },
                ].map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="text-green-400 text-xl mt-0.5">✓</span>
                    <div>
                      <span className={item.bold ? 'font-bold text-green-400' : ''}>
                        {item.text}
                      </span>
                      <span className="text-gray-400 text-sm block">{item.sub}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Contacto directo */}
          <div className="mt-12 max-w-2xl mx-auto bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/10">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
              <div className="text-4xl">📱</div>
              <div>
                <div className="font-bold text-lg">WhatsApp directo con el dueño:</div>
                <a 
                  href="https://wa.me/51944507095" 
                  target="_blank"
                  rel="noopener"
                  className="text-2xl font-bold text-green-400 hover:text-green-300 transition"
                >
                  +51 944 507 095
                </a>
                <div className="text-sm text-gray-400">(No robots, persona real 24/7)</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================
          SISTEMA DE REFERIDOS
      ======================================== */}
      <section id="referidos" className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="text-center mb-12">
            <h3 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              💰 Gana Plata Recomendando
            </h3>
            <p className="text-gray-600 max-w-xl mx-auto">
              Sistema de 3 niveles. Tú invitas, tus amigos invitan, y todos ganan.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-12">
            {[
              { level: 1, bonus: 'S/ 10', desc: 'Por cada amigo directo', color: 'from-yellow-400 to-orange-500' },
              { level: 2, bonus: 'S/ 5', desc: 'Amigo de tu amigo', color: 'from-orange-400 to-red-500' },
              { level: 3, bonus: 'S/ 2', desc: 'Tercer nivel', color: 'from-red-400 to-pink-500' },
            ].map((item) => (
              <div 
                key={item.level} 
                className={`bg-gradient-to-br ${item.color} rounded-2xl p-8 text-center text-white shadow-lg`}
              >
                <div className="text-sm font-bold opacity-90 mb-2">Nivel {item.level}</div>
                <div className="text-5xl font-extrabold mb-3">{item.bonus}</div>
                <div className="text-sm opacity-90">{item.desc}</div>
              </div>
            ))}
          </div>

          {/* Ejemplo calculadora */}
          <div className="max-w-2xl mx-auto bg-gray-900 text-white rounded-2xl p-8 text-center">
            <p className="text-gray-300 mb-4">
              <strong className="text-yellow-400">Ejemplo real:</strong> Invitas 10 amigos, 
              cada uno invita 5, y esos invitan 3...
            </p>
            <div className="text-4xl font-extrabold text-yellow-400 mb-2">
              ¡Ganas S/ 215 extra!
            </div>
            <p className="text-gray-400 text-sm">
              Sin hacer nada, solo por recomendar 🔥
            </p>
          </div>
        </div>
      </section>

      {/* ========================================
          CTA FINAL
      ======================================== */}
      <section className="py-20 gradient-peru text-white">
        <div className="container mx-auto px-6 text-center">
          <div className="text-6xl mb-6 animate-float">🇵🇪</div>
          <h3 className="text-3xl md:text-4xl font-bold mb-6">
            ¿Listo para viajar más barato o ganar más dinero?
          </h3>
          <p className="text-xl text-white/90 mb-10 max-w-xl mx-auto">
            Únete hoy y recibe <span className="font-bold text-yellow-300">S/ 10 gratis</span> de bienvenida
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link 
              href="/registro?role=passenger"
              className="bg-white text-red-600 px-8 py-4 rounded-xl font-bold text-lg hover:bg-gray-100 transition shadow-lg flex items-center justify-center gap-3"
            >
              <span className="text-2xl">👤</span>
              Soy Pasajero
            </Link>
            <Link 
              href="/registro?role=driver"
              className="bg-gray-900 text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-black transition shadow-lg flex items-center justify-center gap-3"
            >
              <span className="text-2xl">🚗</span>
              Soy Conductor
            </Link>
          </div>

          {/* Contacto */}
          <div className="space-y-3 text-white/90">
            <a 
              href="https://wa.me/51944507095" 
              target="_blank"
              rel="noopener"
              className="flex items-center justify-center gap-2 hover:text-white transition"
            >
              <span className="text-green-400">📱</span>
              <span><strong>WhatsApp 24/7:</strong> +51 944 507 095</span>
            </a>
            <div className="flex items-center justify-center gap-2">
              <span className="text-green-400">💚</span>
              <span><strong>Yape:</strong> 944507095</span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================
          FOOTER
      ======================================== */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8 mb-8">
            {/* Info */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl">🇵🇪</span>
                <div>
                  <h4 className="text-xl font-bold">QuickRide Perú</h4>
                  <p className="text-gray-400 text-sm">Por peruanos, para peruanos</p>
                </div>
              </div>
              <p className="text-gray-400 text-sm">
                No somos una empresa extranjera. Somos peruanos que aplicamos las mejores 
                estrategias del mundo para beneficiar a nuestro pueblo.
              </p>
            </div>

            {/* Zonas */}
            <div>
              <h5 className="font-bold text-yellow-400 mb-4">📍 Zonas de Operación</h5>
              <p className="text-gray-400 text-sm">
                Empezamos en San Juan de Lurigancho, Comas, Villa El Salvador, 
                y expandiendo a toda Lima Metropolitana.
              </p>
            </div>

            {/* Contacto */}
            <div>
              <h5 className="font-bold text-yellow-400 mb-4">📞 Contacto Directo</h5>
              <div className="space-y-2 text-gray-400 text-sm">
                <p>WhatsApp: +51 944 507 095</p>
                <p>Yape: 944507095</p>
              </div>
            </div>
          </div>

          {/* Bottom */}
          <div className="border-t border-gray-800 pt-8 text-center">
            <p className="text-gray-500 text-sm">
              © 2026 QuickRide Perú - Lima, Perú
            </p>
            <p className="text-gray-600 text-xs mt-2">
              "Estrategia mundial, corazón peruano" 🇵🇪
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
