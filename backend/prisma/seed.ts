import 'dotenv/config';
import { prisma } from '../src/infrastructure/db/prismaClient';
import { BcryptPasswordHasher } from '../src/infrastructure/security/BcryptPasswordHasher';

async function seed() {
  const hasher = new BcryptPasswordHasher();

  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@eventhub.local')
    .trim()
    .toLowerCase();
  const adminName = process.env.ADMIN_NAME || 'System Admin';
  const adminPassword = process.env.ADMIN_PASSWORD || 'AdminPassword123!';

  const passwordHash = await hasher.hash(adminPassword);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: adminName, role: 'ADMIN' },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash,
      role: 'ADMIN',
    },
  });

  const sampleEvents = [
    {
      eventCode: 'CONC-2027-01',
      name: 'Midnight Electric Live',
      venue: 'Starlight Arena',
      category: 'concert',
      dateTime: new Date('2027-04-18T19:30:00.000Z'),
      ticketPrice: 79.99,
      seatsAvailable: 150,
    },
    {
      eventCode: 'CONF-2027-02',
      name: 'Cloud & AI Engineering Summit',
      venue: 'Metro Convention Center',
      category: 'conference',
      dateTime: new Date('2027-05-22T09:00:00.000Z'),
      ticketPrice: 149.0,
      seatsAvailable: 200,
    },
    {
      eventCode: 'SPRT-2027-03',
      name: 'National T20 Finals',
      venue: 'Apex Cricket Stadium',
      category: 'sports',
      dateTime: new Date('2027-06-12T14:00:00.000Z'),
      ticketPrice: 55.0,
      seatsAvailable: 300,
    },
    {
      eventCode: 'THTR-2027-04',
      name: 'The Glass Orchestra',
      venue: 'Grand Opera House',
      category: 'theatre',
      dateTime: new Date('2027-07-08T18:30:00.000Z'),
      ticketPrice: 95.5,
      seatsAvailable: 80,
    },
  ];

  for (const event of sampleEvents) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {},
      create: event,
    });
  }

  console.log(`Seeded admin (${adminEmail}) and ${sampleEvents.length} sample events.`);
}

seed()
  .catch((err) => {
    console.error('Failed to seed database:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
