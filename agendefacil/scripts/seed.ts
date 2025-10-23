import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create demo business
  const business = await prisma.business.create({
    data: {
      name: 'Barbearia Silva',
      whatsappContact: '11999999999',
      slug: 'barbearia-silva',
      colorHex: '#3B82F6',
    },
  });

  console.log('✅ Created business:', business.name);

  // Create admin user
  const passwordHash = await bcrypt.hash('123456', 10);
  const user = await prisma.user.create({
    data: {
      email: 'admin@barbearia.com',
      passwordHash,
      name: 'João Silva',
      role: 'ADMIN',
      businessId: business.id,
    },
  });

  console.log('✅ Created admin user:', user.email);
  console.log('   Password: 123456');

  // Create services
  const services = await prisma.service.createMany({
    data: [
      {
        businessId: business.id,
        name: 'Corte de Cabelo',
        durationMin: 30,
        priceBrl: 35.0,
      },
      {
        businessId: business.id,
        name: 'Barba',
        durationMin: 20,
        priceBrl: 25.0,
      },
      {
        businessId: business.id,
        name: 'Corte + Barba',
        durationMin: 45,
        priceBrl: 50.0,
      },
      {
        businessId: business.id,
        name: 'Sobrancelha',
        durationMin: 15,
        priceBrl: 15.0,
      },
    ],
  });

  console.log('✅ Created', services.count, 'services');

  // Create sample appointments
  const serviceList = await prisma.service.findMany({
    where: { businessId: business.id },
  });

  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);

  await prisma.appointment.create({
    data: {
      businessId: business.id,
      clientName: 'Carlos Oliveira',
      clientPhone: '11988888888',
      serviceId: serviceList[0].id,
      startTime: tomorrow,
      status: 'PENDING',
    },
  });

  const nextWeek = new Date(now);
  nextWeek.setDate(nextWeek.getDate() + 7);
  nextWeek.setHours(14, 30, 0, 0);

  await prisma.appointment.create({
    data: {
      businessId: business.id,
      clientName: 'Pedro Santos',
      clientPhone: '11977777777',
      serviceId: serviceList[2].id,
      startTime: nextWeek,
      status: 'CONFIRMED',
    },
  });

  console.log('✅ Created 2 sample appointments');

  console.log('\n🎉 Seeding completed!\n');
  console.log('📋 Summary:');
  console.log('   Business: Barbearia Silva');
  console.log('   Booking Link: http://localhost:3000/barbearia-silva');
  console.log('   Admin Email: admin@barbearia.com');
  console.log('   Admin Password: 123456');
  console.log('\n💡 Access http://localhost:3000/login to get started!\n');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
