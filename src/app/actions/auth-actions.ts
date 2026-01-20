// ========================================
// 🐉 ACCIONES DE AUTENTICACIÓN - SERVER ACTIONS
// ========================================

'use server';

import { Client, Account, Databases, ID, Query } from 'node-appwrite';

// Cliente del servidor (con API Key)
const client = new Client()
  .setEndpoint(process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT!)
  .setProject(process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID!)
  .setKey(process.env.APPWRITE_API_KEY || '');

const account = new Account(client);
const databases = new Databases(client);

const DB_ID = process.env.NEXT_PUBLIC_DB_ID || 'imperio_transporte';
const COLLECTIONS = {
  USERS: process.env.NEXT_PUBLIC_COLLECTION_USERS || 'usuarios_imperio',
  DRIVERS: process.env.NEXT_PUBLIC_COLLECTION_DRIVERS || 'conductores_leales',
  REFERRALS: process.env.NEXT_PUBLIC_COLLECTION_REFERRALS || 'referidos_virales',
};

// Generar código de referido único
function generateReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'QR-';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Registrar nuevo usuario
export async function registerUser(data: {
  phone: string;
  name: string;
  email?: string;
  role: 'passenger' | 'driver';
  referralCode?: string;
}) {
  try {
    // Verificar si el teléfono ya existe
    const existingUsers = await databases.listDocuments(
      DB_ID,
      COLLECTIONS.USERS,
      [Query.equal('phone', data.phone)]
    );

    if (existingUsers.total > 0) {
      return { success: false, error: 'Este número ya está registrado' };
    }

    // Crear usuario en la base de datos
    const userId = ID.unique();
    const referralCode = generateReferralCode();

    const newUser = await databases.createDocument(
      DB_ID,
      COLLECTIONS.USERS,
      userId,
      {
        phone: data.phone,
        name: data.name,
        email: data.email || null,
        role: data.role,
        balance: 10, // Bono de bienvenida S/ 10
        referralCode,
        referredBy: data.referralCode || null,
        totalRides: 0,
        rating: 5.0,
        isVerified: false,
        isBlocked: false,
        createdAt: new Date().toISOString(),
      }
    );

    // Si fue referido, registrar el referido y dar bonos
    if (data.referralCode) {
      await processReferral(data.referralCode, userId);
    }

    // Si es conductor, crear perfil adicional
    if (data.role === 'driver') {
      await databases.createDocument(
        DB_ID,
        COLLECTIONS.DRIVERS,
        userId,
        {
          userId,
          vehicleType: 'auto',
          vehiclePlate: '',
          vehicleBrand: '',
          vehicleYear: 2020,
          licenseNumber: '',
          isOnline: false,
          currentLocation: null,
          totalEarnings: 0,
          commissionRate: 0, // 0% primer mes
          joinedAt: new Date().toISOString(),
        }
      );
    }

    return { success: true, user: newUser };
  } catch (error: any) {
    console.error('Error registrando usuario:', error);
    return { success: false, error: error.message || 'Error al registrar' };
  }
}

// Procesar referido (sistema piramidal de 3 niveles)
async function processReferral(referralCode: string, newUserId: string) {
  try {
    // Encontrar al usuario que refirió (nivel 1)
    const referrers = await databases.listDocuments(
      DB_ID,
      COLLECTIONS.USERS,
      [Query.equal('referralCode', referralCode)]
    );

    if (referrers.total === 0) return;

    const level1Referrer = referrers.documents[0];

    // Crear referido nivel 1 (S/ 10)
    await databases.createDocument(
      DB_ID,
      COLLECTIONS.REFERRALS,
      ID.unique(),
      {
        referrerId: level1Referrer.$id,
        referredId: newUserId,
        level: 1,
        bonus: 10,
        status: 'pending',
        createdAt: new Date().toISOString(),
      }
    );

    // Buscar nivel 2 (quien refirió al nivel 1)
    if (level1Referrer.referredBy) {
      const level2Referrers = await databases.listDocuments(
        DB_ID,
        COLLECTIONS.USERS,
        [Query.equal('referralCode', level1Referrer.referredBy)]
      );

      if (level2Referrers.total > 0) {
        const level2Referrer = level2Referrers.documents[0];

        // Crear referido nivel 2 (S/ 5)
        await databases.createDocument(
          DB_ID,
          COLLECTIONS.REFERRALS,
          ID.unique(),
          {
            referrerId: level2Referrer.$id,
            referredId: newUserId,
            level: 2,
            bonus: 5,
            status: 'pending',
            createdAt: new Date().toISOString(),
          }
        );

        // Buscar nivel 3
        if (level2Referrer.referredBy) {
          const level3Referrers = await databases.listDocuments(
            DB_ID,
            COLLECTIONS.USERS,
            [Query.equal('referralCode', level2Referrer.referredBy)]
          );

          if (level3Referrers.total > 0) {
            const level3Referrer = level3Referrers.documents[0];

            // Crear referido nivel 3 (S/ 2)
            await databases.createDocument(
              DB_ID,
              COLLECTIONS.REFERRALS,
              ID.unique(),
              {
                referrerId: level3Referrer.$id,
                referredId: newUserId,
                level: 3,
                bonus: 2,
                status: 'pending',
                createdAt: new Date().toISOString(),
              }
            );
          }
        }
      }
    }
  } catch (error) {
    console.error('Error procesando referido:', error);
  }
}

// Login con teléfono (verificación manual por WhatsApp)
export async function loginWithPhone(phone: string) {
  try {
    const users = await databases.listDocuments(
      DB_ID,
      COLLECTIONS.USERS,
      [Query.equal('phone', phone)]
    );

    if (users.total === 0) {
      return { success: false, error: 'Usuario no encontrado', needsRegister: true };
    }

    const user = users.documents[0];

    if (user.isBlocked) {
      return { success: false, error: 'Tu cuenta está bloqueada. Contacta soporte.' };
    }

    return { success: true, user };
  } catch (error: any) {
    console.error('Error en login:', error);
    return { success: false, error: error.message || 'Error al iniciar sesión' };
  }
}

// Obtener usuario por ID
export async function getUserById(userId: string) {
  try {
    const user = await databases.getDocument(
      DB_ID,
      COLLECTIONS.USERS,
      userId
    );
    return { success: true, user };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// Actualizar perfil de conductor
export async function updateDriverProfile(
  userId: string,
  data: {
    vehicleType?: 'auto' | 'moto' | 'van';
    vehiclePlate?: string;
    vehicleBrand?: string;
    vehicleYear?: number;
    licenseNumber?: string;
  }
) {
  try {
    const updated = await databases.updateDocument(
      DB_ID,
      COLLECTIONS.DRIVERS,
      userId,
      data
    );
    return { success: true, driver: updated };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

// Verificar código de referido
export async function verifyReferralCode(code: string) {
  try {
    const users = await databases.listDocuments(
      DB_ID,
      COLLECTIONS.USERS,
      [Query.equal('referralCode', code)]
    );

    if (users.total === 0) {
      return { success: false, error: 'Código no válido' };
    }

    return { success: true, referrer: users.documents[0].name };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
