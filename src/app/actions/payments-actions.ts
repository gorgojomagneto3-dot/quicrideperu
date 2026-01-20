// ========================================
// 🐉 ACCIONES DE PAGOS YAPE - SERVER ACTIONS
// ========================================

'use server';

import { Client, Databases, ID, Query } from 'node-appwrite';

const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
  .setKey(process.env.APPWRITE_API_KEY || '');

const databases = new Databases(client);

const DB_ID = process.env.NEXT_PUBLIC_DB_ID || 'imperio_transporte';
const YAPE_CEO = process.env.NEXT_PUBLIC_YAPE_CEO || '944507095';

const COLLECTIONS = {
  PAYMENTS: process.env.NEXT_PUBLIC_COLLECTION_PAYMENTS || 'transacciones_yape',
  USERS: process.env.NEXT_PUBLIC_COLLECTION_USERS || 'usuarios_imperio',
  REFERRALS: process.env.NEXT_PUBLIC_COLLECTION_REFERRALS || 'referidos_virales',
};

// Crear solicitud de recarga Yape
export async function crearSolicitudRecarga(data: {
  userId: string;
  amount: number;
  screenshotUrl?: string;
}) {
  try {
    const payment = await databases.createDocument(
      DB_ID,
      COLLECTIONS.PAYMENTS,
      ID.unique(),
      {
        userId: data.userId,
        amount: data.amount,
        type: 'recharge',
        method: 'yape_ceo',
        status: 'pending',
        yapeNumber: YAPE_CEO,
        screenshotUrl: data.screenshotUrl || null,
        createdAt: new Date().toISOString(),
        verifiedAt: null,
        verifiedBy: null,
      }
    );

    return { success: true, payment };
  } catch (error: any) {
    console.error('Error creando recarga:', error);
    return { success: false, error: error.message };
  }
}

// Verificar pago (solo CEO)
export async function verificarPago(paymentId: string, ceoId: string, approved: boolean) {
  try {
    const payment = await databases.getDocument(DB_ID, COLLECTIONS.PAYMENTS, paymentId);

    if (payment.status !== 'pending') {
      return { success: false, error: 'Este pago ya fue procesado' };
    }

    const newStatus = approved ? 'verified' : 'rejected';

    // Actualizar pago
    const updated = await databases.updateDocument(
      DB_ID,
      COLLECTIONS.PAYMENTS,
      paymentId,
      {
        status: newStatus,
        verifiedAt: new Date().toISOString(),
        verifiedBy: ceoId,
      }
    );

    // Si fue aprobado, actualizar balance del usuario
    if (approved) {
      const user = await databases.getDocument(DB_ID, COLLECTIONS.USERS, payment.userId);
      
      // Bono por primera recarga: +20% extra
      const isFirstRecharge = user.balance <= 10; // Solo tiene bono inicial
      const bonus = isFirstRecharge ? payment.amount * 0.2 : 0;
      const totalCredit = payment.amount + bonus;

      await databases.updateDocument(
        DB_ID,
        COLLECTIONS.USERS,
        payment.userId,
        {
          balance: user.balance + totalCredit,
        }
      );

      return { 
        success: true, 
        payment: updated,
        credited: totalCredit,
        bonus,
      };
    }

    return { success: true, payment: updated };
  } catch (error: any) {
    console.error('Error verificando pago:', error);
    return { success: false, error: error.message };
  }
}

// Obtener pagos pendientes (CEO)
export async function obtenerPagosPendientes() {
  try {
    const payments = await databases.listDocuments(
      DB_ID,
      COLLECTIONS.PAYMENTS,
      [
        Query.equal('status', 'pending'),
        Query.orderDesc('createdAt'),
      ]
    );

    // Obtener info de usuarios
    const paymentsWithUsers = await Promise.all(
      payments.documents.map(async (payment: any) => {
        try {
          const user = await databases.getDocument(DB_ID, COLLECTIONS.USERS, payment.userId);
          return {
            ...payment,
            userName: user.name,
            userPhone: user.phone,
            userRole: user.role,
          };
        } catch {
          return payment;
        }
      })
    );

    return { success: true, payments: paymentsWithUsers };
  } catch (error: any) {
    return { success: false, error: error.message, payments: [] };
  }
}

// Obtener historial de pagos de un usuario
export async function obtenerHistorialPagos(userId: string) {
  try {
    const payments = await databases.listDocuments(
      DB_ID,
      COLLECTIONS.PAYMENTS,
      [
        Query.equal('userId', userId),
        Query.orderDesc('createdAt'),
        Query.limit(50),
      ]
    );

    return { success: true, payments: payments.documents };
  } catch (error: any) {
    return { success: false, error: error.message, payments: [] };
  }
}

// Pagar bonos de referidos pendientes
export async function pagarBonosReferidos(referralIds: string[], ceoId: string) {
  try {
    const results = await Promise.all(
      referralIds.map(async (referralId) => {
        const referral = await databases.getDocument(DB_ID, COLLECTIONS.REFERRALS, referralId);
        
        if (referral.status !== 'pending') {
          return { id: referralId, success: false, error: 'Ya pagado' };
        }

        // Actualizar balance del referidor
        const referrer = await databases.getDocument(DB_ID, COLLECTIONS.USERS, referral.referrerId);
        await databases.updateDocument(
          DB_ID,
          COLLECTIONS.USERS,
          referral.referrerId,
          {
            balance: referrer.balance + referral.bonus,
          }
        );

        // Marcar referido como pagado
        await databases.updateDocument(
          DB_ID,
          COLLECTIONS.REFERRALS,
          referralId,
          {
            status: 'paid',
            paidAt: new Date().toISOString(),
          }
        );

        // Registrar el pago
        await databases.createDocument(
          DB_ID,
          COLLECTIONS.PAYMENTS,
          ID.unique(),
          {
            userId: referral.referrerId,
            amount: referral.bonus,
            type: 'referral_bonus',
            method: 'yape_ceo',
            status: 'verified',
            yapeNumber: YAPE_CEO,
            createdAt: new Date().toISOString(),
            verifiedAt: new Date().toISOString(),
            verifiedBy: ceoId,
          }
        );

        return { id: referralId, success: true };
      })
    );

    return { success: true, results };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// Obtener referidos pendientes de pago
export async function obtenerReferidosPendientes() {
  try {
    const referrals = await databases.listDocuments(
      DB_ID,
      COLLECTIONS.REFERRALS,
      [
        Query.equal('status', 'pending'),
        Query.orderDesc('createdAt'),
      ]
    );

    return { success: true, referrals: referrals.documents };
  } catch (error: any) {
    return { success: false, error: error.message, referrals: [] };
  }
}

// Obtener métricas de pagos (CEO Dashboard)
export async function obtenerMetricasPagos(fecha?: string) {
  try {
    const hoy = fecha || new Date().toISOString().split('T')[0];

    // Pagos de hoy
    const pagosHoy = await databases.listDocuments(
      DB_ID,
      COLLECTIONS.PAYMENTS,
      [
        Query.greaterThanEqual('createdAt', `${hoy}T00:00:00.000Z`),
        Query.lessThan('createdAt', `${hoy}T23:59:59.999Z`),
        Query.equal('status', 'verified'),
      ]
    );

    const totalRecargas = pagosHoy.documents
      .filter((p: any) => p.type === 'recharge')
      .reduce((sum: number, p: any) => sum + p.amount, 0);

    const totalBonos = pagosHoy.documents
      .filter((p: any) => p.type === 'referral_bonus')
      .reduce((sum: number, p: any) => sum + p.amount, 0);

    const pendientes = await databases.listDocuments(
      DB_ID,
      COLLECTIONS.PAYMENTS,
      [Query.equal('status', 'pending')]
    );

    return {
      success: true,
      metrics: {
        totalRecargas,
        totalBonos,
        cantidadTransacciones: pagosHoy.total,
        pendientesVerificar: pendientes.total,
      },
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
