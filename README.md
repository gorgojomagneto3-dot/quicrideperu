# 🐉 QuickRide Imperio - 快车帝国

> El imperio del transporte en Lima. Precios chinos, servicio imperial.

## 🚀 Características

- ✅ **Precios 50% más bajos** que Uber y Yango
- ✅ **0% comisión** para conductores el primer mes
- ✅ **Sistema de referidos piramidal** de 3 niveles
- ✅ **IA integrada** para calcular precios competitivos
- ✅ **Mapas gratis** con OpenStreetMap + Leaflet
- ✅ **Backend gratis** con Appwrite Cloud
- ✅ **Hosting gratis** con Vercel

## 📋 Stack Tecnológico

| Componente | Tecnología | Costo |
|------------|------------|-------|
| Frontend | Next.js 14 (App Router) | Gratis |
| Estilos | Tailwind CSS | Gratis |
| Estado | Zustand | Gratis |
| Backend | Appwrite Cloud | Gratis (25K usuarios) |
| Mapas | Leaflet + OpenStreetMap | Gratis |
| IA | OpenAI GPT-4o-mini | ~$50/mes |
| Hosting | Vercel Hobby | Gratis |
| Dominio | quickride.pe | $15/año |

## 🛠️ Instalación

### 1. Clonar el repositorio
```bash
git clone https://github.com/tu-usuario/quickride-imperio.git
cd quickride-imperio
npm install
```

### 2. Configurar Appwrite

1. Ir a [cloud.appwrite.io](https://cloud.appwrite.io)
2. Crear nuevo proyecto: "quickride-imperio"
3. Obtener Project ID y API Key
4. Ejecutar script de setup:
```bash
# Editar scripts/setup-appwrite.js con tus credenciales
node scripts/setup-appwrite.js
```

### 3. Configurar variables de entorno

Copiar `.env.example` a `.env.local` y completar:

```env
NEXT_PUBLIC_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
NEXT_PUBLIC_APPWRITE_PROJECT_ID=tu_project_id
APPWRITE_API_KEY=tu_api_key_secreto
OPENAI_API_KEY=sk-tu_openai_key
NEXT_PUBLIC_YAPE_CEO=944507095
NEXT_PUBLIC_WHATSAPP_CEO=51944507095
```

### 4. Ejecutar en desarrollo
```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000)

## 📁 Estructura del Proyecto

```
quickride-imperio/
├── src/
│   ├── app/
│   │   ├── login/page.tsx
│   │   ├── registro/page.tsx
│   │   ├── conductor/
│   │   │   ├── page.tsx          # Panel de Guerra
│   │   │   └── referidos/page.tsx
│   │   ├── pasajero/
│   │   │   └── page.tsx          # Dashboard pasajero
│   │   ├── ceo/
│   │   │   └── page.tsx          # Panel CEO
│   │   ├── actions/
│   │   │   ├── auth-actions.ts
│   │   │   ├── rides-actions.ts
│   │   │   ├── payments-actions.ts
│   │   │   └── precio-chino.ts   # IA de precios
│   │   ├── layout.tsx
│   │   └── page.tsx              # Landing
│   ├── components/
│   │   └── MapaViaje.tsx         # Mapa Leaflet
│   └── lib/
│       ├── appwrite-imperio.ts   # Config Appwrite
│       ├── realtime-imperio.ts   # WebSockets
│       ├── store-imperio.ts      # Zustand stores
│       └── utils-imperio.ts      # Utilidades
├── scripts/
│   └── setup-appwrite.js         # Setup DB
├── public/
├── .env.example
├── .env.local
└── package.json
```

## 💰 Modelo de Negocio

### Comisiones Conductores
| Período | Comisión |
|---------|----------|
| Mes 1 | 0% |
| Mes 2 | 5% |
| Mes 3+ | 10% |

### Sistema de Referidos (Piramidal)
| Nivel | Bono |
|-------|------|
| Nivel 1 (directo) | S/ 10 |
| Nivel 2 | S/ 5 |
| Nivel 3 | S/ 2 |

### Monetización
- Todos los pagos van al Yape CEO: **944507095**
- Verificación manual vía WhatsApp
- Dashboard CEO actualiza saldos

## 🚀 Deploy en Vercel

```bash
# Login en Vercel
vercel login

# Deploy producción
vercel --prod
```

## 📱 Flujos de Usuario

### Pasajero
1. Registro → Recibe S/ 10 bono
2. Selecciona origen/destino
3. IA calcula precio chino
4. Ve comparativa vs Uber/Yango
5. Solicita viaje
6. Espera conductor

### Conductor
1. Registro → 0% comisión 30 días
2. Recarga saldo vía Yape
3. Se pone online
4. Ve viajes disponibles
5. "Don Lucho" (IA) sugiere aceptar
6. Acepta y completa viajes
7. Gana más que en Uber

### CEO
1. Accede a panel de control
2. Ve métricas en tiempo real
3. Verifica pagos Yape
4. Aprueba recargas
5. Paga bonos de referidos

## 🔧 Scripts Útiles

```bash
# Desarrollo
npm run dev

# Build
npm run build

# Linting
npm run lint

# Setup Appwrite
node scripts/setup-appwrite.js
```

## 🐉 Filosofía China

> "Perder dinero hoy para controlar el mercado mañana"

- **Precios agresivos**: Siempre 30-50% más bajos
- **Crecimiento viral**: Sistema de referidos piramidal
- **Fidelización**: 0% comisión inicial para conductores
- **Mobile-first**: Perú es país móvil
- **WhatsApp**: Canal principal de comunicación

## 📞 Soporte

- **WhatsApp CEO**: +51 944 507 095
- **Yape**: 944507095

---

**快车帝国** - QuickRide Imperio
**征服利马** - Conquista Lima

© 2026 QuickRide Imperio - Lima, Perú 🇵🇪
