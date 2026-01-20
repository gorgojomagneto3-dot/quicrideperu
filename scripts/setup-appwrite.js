// ========================================
// 🐉 SCRIPT PARA CREAR COLECCIONES APPWRITE
// ========================================
// Ejecutar en Node.js después de configurar Appwrite
// node scripts/setup-appwrite.js

const sdk = require('node-appwrite');

// Configuración - CAMBIAR ESTOS VALORES
const APPWRITE_ENDPOINT = 'https://cloud.appwrite.io/v1';
const APPWRITE_PROJECT_ID = 'tu_project_id';
const APPWRITE_API_KEY = 'tu_api_key';

const client = new sdk.Client()
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT_ID)
  .setKey(APPWRITE_API_KEY);

const databases = new sdk.Databases(client);

const DB_ID = 'imperio_transporte';

const COLLECTIONS = {
  USERS: 'usuarios_imperio',
  RIDES: 'viajes_realtime',
  PAYMENTS: 'transacciones_yape',
  DRIVERS: 'conductores_leales',
  REFERRALS: 'referidos_virales',
};

async function setupDatabase() {
  console.log('🐉 Iniciando configuración de base de datos Imperio...\n');

  try {
    // Crear base de datos
    console.log('📦 Creando base de datos...');
    await databases.create(DB_ID, 'Imperio Transporte');
    console.log('✅ Base de datos creada\n');
  } catch (error) {
    if (error.code === 409) {
      console.log('ℹ️ Base de datos ya existe\n');
    } else {
      throw error;
    }
  }

  // Colección: Usuarios
  try {
    console.log('👥 Creando colección usuarios_imperio...');
    await databases.createCollection(DB_ID, COLLECTIONS.USERS, 'Usuarios Imperio', [
      sdk.Permission.read(sdk.Role.any()),
      sdk.Permission.create(sdk.Role.any()),
      sdk.Permission.update(sdk.Role.any()),
    ]);

    await databases.createStringAttribute(DB_ID, COLLECTIONS.USERS, 'phone', 15, true);
    await databases.createStringAttribute(DB_ID, COLLECTIONS.USERS, 'name', 100, true);
    await databases.createEmailAttribute(DB_ID, COLLECTIONS.USERS, 'email', false);
    await databases.createEnumAttribute(DB_ID, COLLECTIONS.USERS, 'role', ['passenger', 'driver', 'ceo'], true);
    await databases.createFloatAttribute(DB_ID, COLLECTIONS.USERS, 'balance', false, 0, 100000, 10);
    await databases.createStringAttribute(DB_ID, COLLECTIONS.USERS, 'referralCode', 20, true);
    await databases.createStringAttribute(DB_ID, COLLECTIONS.USERS, 'referredBy', 20, false);
    await databases.createIntegerAttribute(DB_ID, COLLECTIONS.USERS, 'totalRides', false, 0, 100000, 0);
    await databases.createFloatAttribute(DB_ID, COLLECTIONS.USERS, 'rating', false, 0, 5, 5);
    await databases.createBooleanAttribute(DB_ID, COLLECTIONS.USERS, 'isVerified', false, false);
    await databases.createBooleanAttribute(DB_ID, COLLECTIONS.USERS, 'isBlocked', false, false);
    await databases.createDatetimeAttribute(DB_ID, COLLECTIONS.USERS, 'createdAt', true);

    // Índices
    await databases.createIndex(DB_ID, COLLECTIONS.USERS, 'phone_idx', 'unique', ['phone']);
    await databases.createIndex(DB_ID, COLLECTIONS.USERS, 'referralCode_idx', 'unique', ['referralCode']);

    console.log('✅ Colección usuarios creada\n');
  } catch (error) {
    console.log('⚠️ Error en usuarios:', error.message, '\n');
  }

  // Colección: Viajes
  try {
    console.log('🚗 Creando colección viajes_realtime...');
    await databases.createCollection(DB_ID, COLLECTIONS.RIDES, 'Viajes Realtime', [
      sdk.Permission.read(sdk.Role.any()),
      sdk.Permission.create(sdk.Role.any()),
      sdk.Permission.update(sdk.Role.any()),
    ]);

    await databases.createStringAttribute(DB_ID, COLLECTIONS.RIDES, 'passengerId', 50, true);
    await databases.createStringAttribute(DB_ID, COLLECTIONS.RIDES, 'driverId', 50, false);
    await databases.createStringAttribute(DB_ID, COLLECTIONS.RIDES, 'origin', 500, true); // JSON
    await databases.createStringAttribute(DB_ID, COLLECTIONS.RIDES, 'destination', 500, true); // JSON
    await databases.createFloatAttribute(DB_ID, COLLECTIONS.RIDES, 'distance', true, 0, 1000);
    await databases.createIntegerAttribute(DB_ID, COLLECTIONS.RIDES, 'duration', true, 0, 10000);
    await databases.createFloatAttribute(DB_ID, COLLECTIONS.RIDES, 'price', true, 0, 10000);
    await databases.createFloatAttribute(DB_ID, COLLECTIONS.RIDES, 'priceOriginal', false, 0, 10000);
    await databases.createFloatAttribute(DB_ID, COLLECTIONS.RIDES, 'discount', false, 0, 100);
    await databases.createEnumAttribute(DB_ID, COLLECTIONS.RIDES, 'status', ['pending', 'accepted', 'in_progress', 'completed', 'cancelled'], true);
    await databases.createStringAttribute(DB_ID, COLLECTIONS.RIDES, 'aiSuggestion', 500, false);
    await databases.createStringAttribute(DB_ID, COLLECTIONS.RIDES, 'comparativa', 500, false); // JSON
    await databases.createDatetimeAttribute(DB_ID, COLLECTIONS.RIDES, 'createdAt', true);
    await databases.createDatetimeAttribute(DB_ID, COLLECTIONS.RIDES, 'acceptedAt', false);
    await databases.createDatetimeAttribute(DB_ID, COLLECTIONS.RIDES, 'completedAt', false);
    await databases.createFloatAttribute(DB_ID, COLLECTIONS.RIDES, 'driverEarning', false, 0, 10000);
    await databases.createFloatAttribute(DB_ID, COLLECTIONS.RIDES, 'platformCommission', false, 0, 10000);

    // Índices
    await databases.createIndex(DB_ID, COLLECTIONS.RIDES, 'status_idx', 'key', ['status']);
    await databases.createIndex(DB_ID, COLLECTIONS.RIDES, 'passengerId_idx', 'key', ['passengerId']);
    await databases.createIndex(DB_ID, COLLECTIONS.RIDES, 'driverId_idx', 'key', ['driverId']);

    console.log('✅ Colección viajes creada\n');
  } catch (error) {
    console.log('⚠️ Error en viajes:', error.message, '\n');
  }

  // Colección: Pagos
  try {
    console.log('💰 Creando colección transacciones_yape...');
    await databases.createCollection(DB_ID, COLLECTIONS.PAYMENTS, 'Transacciones Yape', [
      sdk.Permission.read(sdk.Role.any()),
      sdk.Permission.create(sdk.Role.any()),
      sdk.Permission.update(sdk.Role.any()),
    ]);

    await databases.createStringAttribute(DB_ID, COLLECTIONS.PAYMENTS, 'userId', 50, true);
    await databases.createFloatAttribute(DB_ID, COLLECTIONS.PAYMENTS, 'amount', true, 0, 100000);
    await databases.createEnumAttribute(DB_ID, COLLECTIONS.PAYMENTS, 'type', ['recharge', 'commission', 'referral_bonus', 'welcome_bonus'], true);
    await databases.createEnumAttribute(DB_ID, COLLECTIONS.PAYMENTS, 'method', ['yape_ceo'], true);
    await databases.createEnumAttribute(DB_ID, COLLECTIONS.PAYMENTS, 'status', ['pending', 'verified', 'rejected'], true);
    await databases.createStringAttribute(DB_ID, COLLECTIONS.PAYMENTS, 'yapeNumber', 15, true);
    await databases.createStringAttribute(DB_ID, COLLECTIONS.PAYMENTS, 'screenshotUrl', 500, false);
    await databases.createStringAttribute(DB_ID, COLLECTIONS.PAYMENTS, 'verifiedBy', 50, false);
    await databases.createDatetimeAttribute(DB_ID, COLLECTIONS.PAYMENTS, 'createdAt', true);
    await databases.createDatetimeAttribute(DB_ID, COLLECTIONS.PAYMENTS, 'verifiedAt', false);

    // Índices
    await databases.createIndex(DB_ID, COLLECTIONS.PAYMENTS, 'status_idx', 'key', ['status']);
    await databases.createIndex(DB_ID, COLLECTIONS.PAYMENTS, 'userId_idx', 'key', ['userId']);

    console.log('✅ Colección pagos creada\n');
  } catch (error) {
    console.log('⚠️ Error en pagos:', error.message, '\n');
  }

  // Colección: Conductores
  try {
    console.log('🚗 Creando colección conductores_leales...');
    await databases.createCollection(DB_ID, COLLECTIONS.DRIVERS, 'Conductores Leales', [
      sdk.Permission.read(sdk.Role.any()),
      sdk.Permission.create(sdk.Role.any()),
      sdk.Permission.update(sdk.Role.any()),
    ]);

    await databases.createStringAttribute(DB_ID, COLLECTIONS.DRIVERS, 'userId', 50, true);
    await databases.createEnumAttribute(DB_ID, COLLECTIONS.DRIVERS, 'vehicleType', ['auto', 'moto', 'van'], true);
    await databases.createStringAttribute(DB_ID, COLLECTIONS.DRIVERS, 'vehiclePlate', 20, false);
    await databases.createStringAttribute(DB_ID, COLLECTIONS.DRIVERS, 'vehicleBrand', 50, false);
    await databases.createIntegerAttribute(DB_ID, COLLECTIONS.DRIVERS, 'vehicleYear', false, 1990, 2030);
    await databases.createStringAttribute(DB_ID, COLLECTIONS.DRIVERS, 'licenseNumber', 30, false);
    await databases.createBooleanAttribute(DB_ID, COLLECTIONS.DRIVERS, 'isOnline', false, false);
    await databases.createStringAttribute(DB_ID, COLLECTIONS.DRIVERS, 'currentLocation', 200, false); // JSON
    await databases.createFloatAttribute(DB_ID, COLLECTIONS.DRIVERS, 'totalEarnings', false, 0, 1000000, 0);
    await databases.createIntegerAttribute(DB_ID, COLLECTIONS.DRIVERS, 'commissionRate', false, 0, 100, 0);
    await databases.createDatetimeAttribute(DB_ID, COLLECTIONS.DRIVERS, 'joinedAt', true);

    // Índices
    await databases.createIndex(DB_ID, COLLECTIONS.DRIVERS, 'userId_idx', 'unique', ['userId']);
    await databases.createIndex(DB_ID, COLLECTIONS.DRIVERS, 'isOnline_idx', 'key', ['isOnline']);

    console.log('✅ Colección conductores creada\n');
  } catch (error) {
    console.log('⚠️ Error en conductores:', error.message, '\n');
  }

  // Colección: Referidos
  try {
    console.log('👥 Creando colección referidos_virales...');
    await databases.createCollection(DB_ID, COLLECTIONS.REFERRALS, 'Referidos Virales', [
      sdk.Permission.read(sdk.Role.any()),
      sdk.Permission.create(sdk.Role.any()),
      sdk.Permission.update(sdk.Role.any()),
    ]);

    await databases.createStringAttribute(DB_ID, COLLECTIONS.REFERRALS, 'referrerId', 50, true);
    await databases.createStringAttribute(DB_ID, COLLECTIONS.REFERRALS, 'referredId', 50, true);
    await databases.createIntegerAttribute(DB_ID, COLLECTIONS.REFERRALS, 'level', true, 1, 3);
    await databases.createFloatAttribute(DB_ID, COLLECTIONS.REFERRALS, 'bonus', true, 0, 100);
    await databases.createEnumAttribute(DB_ID, COLLECTIONS.REFERRALS, 'status', ['pending', 'paid'], true);
    await databases.createDatetimeAttribute(DB_ID, COLLECTIONS.REFERRALS, 'createdAt', true);
    await databases.createDatetimeAttribute(DB_ID, COLLECTIONS.REFERRALS, 'paidAt', false);

    // Índices
    await databases.createIndex(DB_ID, COLLECTIONS.REFERRALS, 'status_idx', 'key', ['status']);
    await databases.createIndex(DB_ID, COLLECTIONS.REFERRALS, 'referrerId_idx', 'key', ['referrerId']);

    console.log('✅ Colección referidos creada\n');
  } catch (error) {
    console.log('⚠️ Error en referidos:', error.message, '\n');
  }

  console.log('🐉 ¡Configuración completada!');
  console.log('');
  console.log('Próximos pasos:');
  console.log('1. Copia las credenciales a tu .env.local');
  console.log('2. Ejecuta: npm run dev');
  console.log('3. ¡Conquista Lima! 征服利马');
}

setupDatabase().catch(console.error);
