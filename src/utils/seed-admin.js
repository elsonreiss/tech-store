require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { Pool } = require('pg');
const { PrismaPg } = require('@prisma/adapter-pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const seedAdmin = async () => {
  try {
    // Para simplificar: Pega a primeira conta de e-mail que você gerou lá pelo Postman
    const emailDaConta = process.argv[2]; // Pega da CLI ex: node seed-admin.js "teste@techstore.com"

    if (!emailDaConta) {
      console.log('⚠️ USO CORRETO: node src/utils/seed-admin.js "seu_email_aqui@site.com"');
      process.exit(1);
    }

    const contaOriginal = await prisma.user.findUnique({
      where: { email: emailDaConta }
    });

    if (!contaOriginal) {
      console.log('🚨 CONTA INEXISTENTE: Não localizamos esse e-mail no Banco de Dados Supabase.');
      process.exit(1);
    }

    // Promovendo a conta forçosamente no Banco de Dados via Código Nativo
    await prisma.user.update({
      where: { email: emailDaConta },
      data: { role: 'ADMIN' }
    });

    console.log(`✅ SUCESSO ABSOLUTO! A conta do usuário "${contaOriginal.nome}" agora possui super-poderes [Role = ADMIN]. Volte ao Postman e dispare o login dessa conta. O seu Token JWT vai nascer carregando o crachá administrativo.`);
    process.exit(0);

  } catch (error) {
    console.error('Falha catastrófica operando script administrativo:', error);
    process.exit(1);
  }
};

seedAdmin();
