const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');
const { PrismaClient } = require('@prisma/client');

// No Prisma 7, o "engine" nativo foi removido e precisamos explicitamente configurar um Driver Adapter
// Pegamos a sua variável DATABASE_URL (que contém o pooling do Supabase)
const connectionString = process.env.DATABASE_URL;

// 1. Instanciamos um Pool nativo do Postgres
const pool = new Pool({ connectionString });

// 2. Instanciamos o adaptador do Prisma para esse Pool
const adapter = new PrismaPg(pool);

// 3. Inicializamos o PrismaClient passando esse adaptador explicitamente!
const prisma = new PrismaClient({ adapter });

module.exports = prisma;
