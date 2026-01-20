// ========================================
// 🇵🇪 QUICKRIDE PERÚ - UTILIDADES
// "Estrategia mundial, corazón peruano"
// ========================================

import { YAPE_CEO, WHATSAPP_CEO } from './appwrite-imperio';

// ========================================
// FORMATEO DE PRECIOS Y MEDIDAS
// ========================================

// Formatear precio en Soles peruanos
export function formatPrice(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

// Formatear distancia en km o metros
export function formatDistance(meters: number): string {
  const km = meters / 1000;
  return km < 1 ? `${meters.toFixed(0)} m` : `${km.toFixed(1)} km`;
}

// Formatear duración del viaje
export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${hours}h ${remainingMinutes}min`;
}

// ========================================
// SISTEMA DE REFERIDOS PERUANO
// ========================================

// Generar código de referido único (formato QR-XXXXXX)
export function generateReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'QR-';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Calcular bonos por nivel de referido (sistema piramidal 3 niveles)
export function calculateReferralBonus(level: 1 | 2 | 3): number {
  const bonuses = { 1: 10, 2: 5, 3: 2 }; // S/ 10, S/ 5, S/ 2
  return bonuses[level];
}

// ========================================
// CÁLCULOS DE DISTANCIA Y TIEMPO
// ========================================

// Calcular distancia entre dos puntos usando Haversine (en metros)
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Radio de la Tierra en metros
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Estimar duración del viaje considerando tráfico limeño
// Lima promedio: 15 km/h hora pico, 25 km/h hora normal
export function estimateDuration(distanceMeters: number, isRushHour: boolean): number {
  const speedKmh = isRushHour ? 15 : 25;
  const speedMs = (speedKmh * 1000) / 3600; // m/s
  return distanceMeters / speedMs;
}

// ========================================
// VERIFICACIÓN DE HORARIOS LIMA
// ========================================

// Hora pico en Lima: 7-9 AM y 5-8 PM
export function isRushHour(): boolean {
  const hour = new Date().getHours();
  return (hour >= 7 && hour <= 9) || (hour >= 17 && hour <= 20);
}

// Fin de semana
export function isWeekend(): boolean {
  const day = new Date().getDay();
  return day === 0 || day === 6;
}

// Madrugada (tarifa nocturna)
export function isNightTime(): boolean {
  const hour = new Date().getHours();
  return hour >= 0 && hour <= 5;
}

// ========================================
// UTILIDADES DE CONTACTO
// ========================================

// Copiar al portapapeles
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

// Abrir WhatsApp del CEO (contacto directo)
export function openWhatsAppCEO(message: string = ''): void {
  const encodedMessage = encodeURIComponent(message);
  window.open(`https://wa.me/${WHATSAPP_CEO}?text=${encodedMessage}`, '_blank');
}

// Abrir Yape (deep link para móviles peruanos)
export function openYape(): void {
  if (/Android|iPhone|iPad/i.test(navigator.userAgent)) {
    window.location.href = `yape://send?phone=${YAPE_CEO}`;
  }
}

// ========================================
// VALIDACIÓN DE TELÉFONOS PERUANOS
// ========================================

// Validar número de celular peruano (9 dígitos, empieza con 9)
export function validatePeruPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '');
  return /^9\d{8}$/.test(cleaned);
}

// Formatear número de teléfono peruano (999 999 999)
export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 9) {
    return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
  }
  return phone;
}

// ========================================
// SISTEMA DE COMISIONES
// ========================================

// Calcular comisión según antigüedad del conductor
// Mes 1: 0%, Mes 2: 5%, Mes 3+: 10%
export function calculateCommissionRate(joinedAt: Date): number {
  const now = new Date();
  const daysSinceJoin = Math.floor((now.getTime() - joinedAt.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysSinceJoin <= 30) return 0;   // Primer mes: 0% comisión
  if (daysSinceJoin <= 60) return 5;   // Segundo mes: 5%
  return 10;                            // Tercer mes+: 10%
}

// ========================================
// SALUDOS PERSONALIZADOS
// ========================================

// Obtener saludo según hora del día (estilo peruano)
export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 6) return '🌙 Buenas noches, causa';
  if (hour < 12) return '☀️ Buenos días, hermano';
  if (hour < 18) return '🌤️ Buenas tardes, pata';
  return '🌙 Buenas noches, causa';
}

// ========================================
// DATOS DE LIMA - DISTRITOS Y LUGARES
// ========================================

// Distritos de Lima para autocompletado
export const LIMA_DISTRICTS = [
  // Lima Moderna
  'Miraflores', 'San Isidro', 'Barranco', 'Surco', 'La Molina',
  'San Borja', 'Lince', 'Jesús María', 'Pueblo Libre', 'Magdalena',
  'San Miguel', 'Surquillo',
  // Lima Centro
  'Lima Centro', 'Breña', 'La Victoria', 'Rímac',
  // Lima Norte
  'Los Olivos', 'San Martín de Porres', 'Comas', 'Independencia', 'Carabayllo',
  'Puente Piedra', 'Ancón',
  // Lima Este
  'San Juan de Lurigancho', 'Ate', 'Santa Anita', 'El Agustino', 'San Luis',
  'La Victoria', 'Chaclacayo', 'Lurigancho-Chosica',
  // Lima Sur
  'Villa El Salvador', 'Villa María del Triunfo', 'San Juan de Miraflores',
  'Chorrillos', 'Lurín', 'Pachacámac', 'Punta Hermosa',
  // Callao
  'Callao', 'La Perla', 'Bellavista', 'Carmen de la Legua', 'Ventanilla',
];

// Lugares populares de Lima con coordenadas
export const POPULAR_PLACES = [
  { name: 'Aeropuerto Jorge Chávez', lat: -12.0219, lng: -77.1143 },
  { name: 'Plaza San Martín', lat: -12.0512, lng: -77.0348 },
  { name: 'Larcomar', lat: -12.1317, lng: -77.0283 },
  { name: 'Jockey Plaza', lat: -12.0848, lng: -76.9782 },
  { name: 'Real Plaza Salaverry', lat: -12.0889, lng: -77.0503 },
  { name: 'Mega Plaza', lat: -11.9891, lng: -77.0593 },
  { name: 'Plaza Norte', lat: -11.9964, lng: -77.0608 },
  { name: 'Mall del Sur', lat: -12.1564, lng: -76.9861 },
  { name: 'Universidad San Marcos', lat: -12.0584, lng: -77.0810 },
  { name: 'Universidad Católica (PUCP)', lat: -12.0693, lng: -77.0794 },
  { name: 'UNI', lat: -12.0217, lng: -77.0492 },
  { name: 'USIL', lat: -12.1128, lng: -76.9753 },
  { name: 'Estadio Nacional', lat: -12.0679, lng: -77.0333 },
  { name: 'Estadio Monumental', lat: -12.0567, lng: -76.9356 },
  { name: 'Wong de Benavides', lat: -12.1078, lng: -77.0107 },
  { name: 'Mercado Central', lat: -12.0505, lng: -77.0292 },
  { name: 'Gamarra', lat: -12.0650, lng: -77.0164 },
  { name: 'Parque Kennedy', lat: -12.1197, lng: -77.0289 },
];

// ========================================
// CONSTANTES DE NEGOCIO
// ========================================

// Tarifas base QuickRide Perú
export const PRICING = {
  BASE_FARE: 2.50,           // Tarifa base S/
  PER_KM: 1.20,              // Por kilómetro S/
  PER_MIN: 0.15,             // Por minuto S/
  MIN_FARE: 4.00,            // Tarifa mínima S/
  NIGHT_MULTIPLIER: 1.25,    // Recargo nocturno 25%
  RUSH_MULTIPLIER: 1.15,     // Recargo hora pico 15%
};

// Bonos de bienvenida
export const BONUSES = {
  NEW_USER: 10,              // Bono nuevo usuario S/
  NEW_DRIVER_DAYS: 30,       // Días sin comisión conductor nuevo
  FIRST_RECHARGE_BONUS: 0.20, // 20% extra primera recarga
};
