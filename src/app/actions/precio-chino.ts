// ========================================
// 🐉 SISTEMA DE PRECIOS CHINO - IA AGRESIVA
// ========================================

'use server';

import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface PrecioContexto {
  origen: string;
  destino: string;
  distanciaKm: number;
  hora: string;
  diaSemana: string;
  usuarioEsNuevo: boolean;
  esConductorNuevo: boolean;
}

interface PrecioResultado {
  precioBase: number;
  descuentoPorcentaje: number;
  precioFinal: number;
  comparativa: {
    uber: number;
    yango: number;
    taxi: number;
  };
  mensaje: string;
  estrategia: 'ultra_agresiva' | 'agresiva' | 'normal';
  ahorro: number;
  gananciaCondutor: number;
  comisionPlataforma: number;
}

// Calcular precio con IA (GPT-4o-mini - económico)
export async function calcularPrecioChino(contexto: PrecioContexto): Promise<PrecioResultado> {
  const prompt = `
Eres el algoritmo de precios de QuickRide, startup china que quiere dominar Lima.

REGLAS DE HIERRO (NUNCA ROMPER):
1. SIEMPRE ser 30-50% más barato que Uber/Yango
2. Usuario NUEVO (primer viaje): 50% descuento adicional
3. HORA PICO (7-9am, 5-8pm): solo 25% más barato (demanda alta)
4. MADRUGADA (12am-5am): 60% más barato (incentivar uso)
5. FIN DE SEMANA: 40% más barato
6. Precio MÍNIMO: S/ 4 (nunca menos)
7. Precio MÁXIMO: 40% menos que Uber siempre

CONTEXTO DEL VIAJE:
- Ruta: ${contexto.origen} → ${contexto.destino}
- Distancia: ${contexto.distanciaKm} km
- Hora actual: ${contexto.hora}
- Día: ${contexto.diaSemana}
- Usuario nuevo: ${contexto.usuarioEsNuevo ? 'SÍ' : 'NO'}

PRECIOS REFERENCIA LIMA 2024:
- Uber: S/ 2.50 base + S/ 1.20/km + S/ 0.25/min
- Yango: S/ 2.00 base + S/ 1.00/km + S/ 0.20/min
- Taxi calle: S/ 5 base + S/ 1.50/km

CALCULA y responde SOLO en JSON válido (sin markdown):
{
  "precioBase": <número - precio referencia Yango>,
  "descuentoPorcentaje": <número 0-60>,
  "precioFinal": <número - nuestro precio>,
  "comparativa": {
    "uber": <número>,
    "yango": <número>,
    "taxi": <número>
  },
  "mensaje": "<mensaje de marketing en español>",
  "estrategia": "<ultra_agresiva|agresiva|normal>"
}`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 300,
    });

    const respuestaRaw = completion.choices[0].message.content || '{}';
    // Limpiar respuesta de posibles markdown
    const jsonClean = respuestaRaw.replace(/```json\n?|\n?```/g, '').trim();
    const respuesta = JSON.parse(jsonClean);

    // Calcular ganancia conductor y comisión
    const comisionRate = contexto.esConductorNuevo ? 0 : 0.10; // 0% o 10%
    const comisionPlataforma = respuesta.precioFinal * comisionRate;
    const gananciaCondutor = respuesta.precioFinal - comisionPlataforma;
    const ahorro = respuesta.comparativa.yango - respuesta.precioFinal;

    return {
      ...respuesta,
      ahorro: Math.max(0, ahorro),
      gananciaCondutor,
      comisionPlataforma,
    };
  } catch (error) {
    console.error('Error OpenAI, usando fallback:', error);
    return calcularPrecioFallback(contexto);
  }
}

// Fallback manual si OpenAI falla
function calcularPrecioFallback(contexto: PrecioContexto): PrecioResultado {
  // Precios base por km (referencia Yango)
  const precioBaseKm = 1.0; // S/ por km
  const tarifaBase = 2.0; // S/ base
  
  // Calcular precio Yango (referencia)
  const precioYango = tarifaBase + (contexto.distanciaKm * precioBaseKm);
  const precioUber = tarifaBase + 0.50 + (contexto.distanciaKm * 1.20);
  const precioTaxi = 5 + (contexto.distanciaKm * 1.50);

  // Determinar descuento
  let descuento = 0.35; // 35% por defecto

  if (contexto.usuarioEsNuevo) {
    descuento = 0.50; // 50% para nuevos
  } else if (contexto.hora >= '07:00' && contexto.hora <= '09:00') {
    descuento = 0.25; // Hora pico mañana
  } else if (contexto.hora >= '17:00' && contexto.hora <= '20:00') {
    descuento = 0.25; // Hora pico tarde
  } else if (contexto.hora >= '00:00' && contexto.hora <= '05:00') {
    descuento = 0.60; // Madrugada
  } else if (['Sábado', 'Domingo'].includes(contexto.diaSemana)) {
    descuento = 0.40; // Fin de semana
  }

  const precioFinal = Math.max(4, precioYango * (1 - descuento));
  const comisionRate = contexto.esConductorNuevo ? 0 : 0.10;
  const comisionPlataforma = precioFinal * comisionRate;
  const gananciaCondutor = precioFinal - comisionPlataforma;

  return {
    precioBase: Math.round(precioYango * 100) / 100,
    descuentoPorcentaje: descuento * 100,
    precioFinal: Math.round(precioFinal * 100) / 100,
    comparativa: {
      uber: Math.round(precioUber * 100) / 100,
      yango: Math.round(precioYango * 100) / 100,
      taxi: Math.round(precioTaxi * 100) / 100,
    },
    mensaje: contexto.usuarioEsNuevo 
      ? '🎉 ¡Precio de bienvenida! 50% descuento en tu primer viaje'
      : '💰 Precio chino: más barato que la competencia',
    estrategia: descuento >= 0.50 ? 'ultra_agresiva' : descuento >= 0.35 ? 'agresiva' : 'normal',
    ahorro: Math.max(0, precioYango - precioFinal),
    gananciaCondutor: Math.round(gananciaCondutor * 100) / 100,
    comisionPlataforma: Math.round(comisionPlataforma * 100) / 100,
  };
}

// Obtener sugerencia IA para negociación (Don Lucho)
export async function obtenerSugerenciaNegociacion(
  viaje: {
    origen: string;
    destino: string;
    precioOfrecido: number;
    distanciaKm: number;
  }
): Promise<string> {
  const prompt = `
Eres "Don Lucho", un taxista veterano de Lima con 30 años de experiencia.
Un pasajero quiere ir de ${viaje.origen} a ${viaje.destino} (${viaje.distanciaKm} km).
El precio ofrecido es S/ ${viaje.precioOfrecido}.

¿Deberías aceptar? Responde en máximo 2 oraciones cortas, como hablaría un taxista limeño.
Incluye jerga peruana si aplica (chamba, jato, etc).
Si es buen precio, sé entusiasta. Si es bajo, sugiere negociar.`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 100,
    });

    return completion.choices[0].message.content || 'Buena chamba, compadre. ¡Acepta!';
  } catch {
    // Fallback simple
    if (viaje.precioOfrecido >= viaje.distanciaKm * 1.2) {
      return '¡Buena chamba, compadre! Este viaje vale la pena. 🚗';
    } else {
      return 'Hmm, está bajito el precio. Intenta negociar un poco más.';
    }
  }
}
