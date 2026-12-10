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

  const adminPasswordHash = await hasher.hash(adminPassword);

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: adminName, passwordHash: adminPasswordHash, role: 'ADMIN' },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
    },
  });

  const testUserPasswordHash = await hasher.hash('UserPassword123!');

  const demoUser = await prisma.user.upsert({
    where: { email: 'user@eventhub.local' },
    update: { name: 'Demo User', passwordHash: testUserPasswordHash, role: 'USER' },
    create: {
      name: 'Demo User',
      email: 'user@eventhub.local',
      passwordHash: testUserPasswordHash,
      role: 'USER',
    },
  });

  await prisma.user.upsert({
    where: { email: 'alex@eventhub.local' },
    update: { name: 'Alex Rivera', passwordHash: testUserPasswordHash, role: 'USER' },
    create: {
      name: 'Alex Rivera',
      email: 'alex@eventhub.local',
      passwordHash: testUserPasswordHash,
      role: 'USER',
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
    {
      eventCode: 'CMDY-2027-05',
      name: 'Late Night Standup Gala',
      venue: 'Laugh Factory Downtown',
      category: 'comedy',
      dateTime: new Date('2027-08-14T20:00:00.000Z'),
      ticketPrice: 35.0,
      seatsAvailable: 3,
    },
    {
      eventCode: 'FEST-2027-06',
      name: 'Sunset Acoustic Festival',
      venue: 'Riverside Amphitheater',
      category: 'concert',
      dateTime: new Date('2027-09-05T17:00:00.000Z'),
      ticketPrice: 120.0,
      seatsAvailable: 0,
    },
    {
      eventCode: 'WKSP-2027-07',
      name: 'TypeScript & Clean Architecture Workshop',
      venue: 'Innovation Hub Room A',
      category: 'workshop',
      dateTime: new Date('2027-10-19T10:00:00.000Z'),
      ticketPrice: 25.0,
      seatsAvailable: 40,
    },
    {
      eventCode: 'PAST-2025-01',
      name: 'Retro Vinyl Night',
      venue: 'Old Town Hall',
      category: 'concert',
      dateTime: new Date('2025-11-15T18:00:00.000Z'),
      ticketPrice: 45.0,
      seatsAvailable: 60,
    },
  ];

  for (const event of sampleEvents) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {},
      create: event,
    });
  }

  const existingBookings = await prisma.booking.count({
    where: { userId: demoUser.id },
  });

  if (existingBookings === 0) {
    const concertEvent = await prisma.event.findUnique({
      where: { eventCode: 'CONC-2027-01' },
    });
    const sportsEvent = await prisma.event.findUnique({
      where: { eventCode: 'SPRT-2027-03' },
    });

    if (concertEvent && concertEvent.seatsAvailable >= 2) {
      await prisma.$transaction(async (tx) => {
        await tx.event.update({
          where: { id: concertEvent.id },
          data: { seatsAvailable: { decrement: 2 } },
        });
        await tx.booking.create({
          data: {
            userId: demoUser.id,
            eventId: concertEvent.id,
            tickets: 2,
            totalPrice: Number(concertEvent.ticketPrice) * 2,
            status: 'CONFIRMED',
          },
        });
      });
    }

    if (sportsEvent) {
      await prisma.booking.create({
        data: {
          userId: demoUser.id,
          eventId: sportsEvent.id,
          tickets: 1,
          totalPrice: Number(sportsEvent.ticketPrice),
          status: 'CANCELLED',
        },
      });
    }
  }

  console.log(
    `Seeded admin (${adminEmail}), test users (user@eventhub.local, alex@eventhub.local), ${sampleEvents.length} sample events, and initial demo bookings.`
  );
}

seed()
  .catch((err) => {
    console.error('Failed to seed database:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
