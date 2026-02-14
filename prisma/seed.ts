import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create company settings
  await prisma.companySettings.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      companyName: 'Munro Event Rentals',
      email: 'info@munrorentals.com',
      phone: '(555) 000-1234',
      address: '1234 Warehouse Blvd',
      city: 'Austin',
      state: 'TX',
      zip: '78701',
      website: 'https://munrorentals.com',
      taxRate: 8.25,
      currency: 'USD',
      timezone: 'America/Chicago',
      defaultTerms: 'Payment is due in full 7 days before the event date. A 50% deposit is required to confirm your booking.',
    },
  });

  // Create users
  const john = await prisma.user.upsert({
    where: { email: 'john@munrorentals.com' },
    update: {},
    create: {
      email: 'john@munrorentals.com',
      name: 'John Munro',
      role: 'admin',
      phone: '(555) 000-1234',
    },
  });

  const jane = await prisma.user.upsert({
    where: { email: 'jane@munrorentals.com' },
    update: {},
    create: {
      email: 'jane@munrorentals.com',
      name: 'Jane Smith',
      role: 'sales',
      phone: '(555) 000-5678',
    },
  });

  // Create inventory categories
  const chairs = await prisma.inventoryCategory.create({ data: { name: 'Chairs', color: '#8b5cf6' } });
  const tables = await prisma.inventoryCategory.create({ data: { name: 'Tables', color: '#3b82f6' } });
  const linens = await prisma.inventoryCategory.create({ data: { name: 'Linens', color: '#f59e0b' } });
  const lighting = await prisma.inventoryCategory.create({ data: { name: 'Lighting', color: '#10b981' } });
  const tents = await prisma.inventoryCategory.create({ data: { name: 'Tents', color: '#ef4444' } });
  const decor = await prisma.inventoryCategory.create({ data: { name: 'Decor', color: '#ec4899' } });

  // Create inventory items
  const items = await Promise.all([
    prisma.inventoryItem.create({ data: { name: 'Gold Chiavari Chair', sku: 'CHR-001', categoryId: chairs.id, quantity: 200, availableQty: 156, price: 8.50, replaceCost: 85, condition: 'excellent' } }),
    prisma.inventoryItem.create({ data: { name: 'White Folding Chair', sku: 'CHR-002', categoryId: chairs.id, quantity: 300, availableQty: 245, price: 4.00, replaceCost: 35, condition: 'good' } }),
    prisma.inventoryItem.create({ data: { name: 'Round Table 60"', sku: 'TBL-001', categoryId: tables.id, quantity: 50, availableQty: 38, price: 25.00, replaceCost: 250, condition: 'excellent' } }),
    prisma.inventoryItem.create({ data: { name: 'Rustic Farm Table 8ft', sku: 'TBL-002', categoryId: tables.id, quantity: 20, availableQty: 14, price: 75.00, replaceCost: 600, condition: 'excellent' } }),
    prisma.inventoryItem.create({ data: { name: 'Cocktail Table 30"', sku: 'TBL-003', categoryId: tables.id, quantity: 25, availableQty: 18, price: 35.00, replaceCost: 200, condition: 'excellent' } }),
    prisma.inventoryItem.create({ data: { name: 'White Linen Tablecloth 120"', sku: 'LIN-001', categoryId: linens.id, quantity: 100, availableQty: 72, price: 12.00, replaceCost: 45, condition: 'good' } }),
    prisma.inventoryItem.create({ data: { name: 'Navy Satin Napkins', sku: 'LIN-002', categoryId: linens.id, quantity: 500, availableQty: 420, price: 2.50, replaceCost: 8, condition: 'excellent' } }),
    prisma.inventoryItem.create({ data: { name: 'LED Uplighting Kit', sku: 'LGT-001', categoryId: lighting.id, quantity: 30, availableQty: 24, price: 45.00, replaceCost: 350, condition: 'excellent' } }),
    prisma.inventoryItem.create({ data: { name: 'Crystal Chandelier', sku: 'LGT-002', categoryId: lighting.id, quantity: 8, availableQty: 5, price: 150.00, replaceCost: 1200, condition: 'excellent' } }),
    prisma.inventoryItem.create({ data: { name: 'String Light Strand 50ft', sku: 'LGT-003', categoryId: lighting.id, quantity: 40, availableQty: 32, price: 25.00, replaceCost: 75, condition: 'good' } }),
    prisma.inventoryItem.create({ data: { name: 'Premium White Tent 40x60', sku: 'TNT-001', categoryId: tents.id, quantity: 3, availableQty: 1, price: 2500.00, replaceCost: 15000, condition: 'good' } }),
    prisma.inventoryItem.create({ data: { name: 'Glass Votive Holders', sku: 'DEC-001', categoryId: decor.id, quantity: 200, availableQty: 180, price: 3.00, replaceCost: 12, condition: 'excellent' } }),
  ]);

  // Create clients
  const sarah = await prisma.client.create({ data: { name: 'Sarah Morrison', email: 'sarah@email.com', phone: '(555) 123-4567', address: '123 Oak St', city: 'Boston', state: 'MA', zip: '02101', tags: 'wedding,repeat' } });
  const techcorp = await prisma.client.create({ data: { name: 'TechCorp Inc.', email: 'events@techcorp.com', phone: '(555) 234-5678', company: 'TechCorp Inc.', address: '500 Congress Ave', city: 'Austin', state: 'TX', zip: '78701', tags: 'corporate,repeat,premium', vipDiscount: 10 } });
  const mike = await prisma.client.create({ data: { name: 'Mike Johnson', email: 'mike.j@email.com', phone: '(555) 345-6789', address: '45 Pine St', city: 'Portland', state: 'OR', zip: '97201', tags: 'birthday' } });
  const hearts = await prisma.client.create({ data: { name: 'Hearts Foundation', email: 'info@hearts.org', phone: '(555) 456-7890', company: 'Hearts Foundation', address: '200 Park Ln', city: 'Denver', state: 'CO', zip: '80201', tags: 'nonprofit,repeat', taxExempt: true } });
  const elena = await prisma.client.create({ data: { name: 'Elena Rivera', email: 'elena.r@email.com', phone: '(555) 567-8901', address: '78 Rosa Blvd', city: 'Miami', state: 'FL', zip: '33101', tags: 'quinceañera' } });

  // Create projects
  const wedding = await prisma.project.create({ data: { name: 'Morrison Wedding Reception', clientId: sarah.id, userId: john.id, eventDate: new Date('2026-02-18'), venue: 'Grand Ballroom', venueAddress: '123 Main St, Boston, MA', status: 'confirmed' } });
  const gala = await prisma.project.create({ data: { name: 'TechCorp Annual Gala', clientId: techcorp.id, userId: john.id, eventDate: new Date('2026-02-22'), venue: 'Convention Center', venueAddress: '500 Congress Ave, Austin, TX', status: 'confirmed' } });
  const birthday = await prisma.project.create({ data: { name: 'Johnson Birthday Party', clientId: mike.id, userId: jane.id, eventDate: new Date('2026-02-25'), venue: 'Lakeside Pavilion', venueAddress: '45 Lake Dr, Portland, OR', status: 'proposal' } });
  const fundraiser = await prisma.project.create({ data: { name: 'Spring Fundraiser', clientId: hearts.id, userId: john.id, eventDate: new Date('2026-03-01'), venue: 'City Park', venueAddress: '200 Park Lane, Denver, CO', status: 'inquiry' } });
  const quince = await prisma.project.create({ data: { name: 'Rivera Quinceañera', clientId: elena.id, userId: jane.id, eventDate: new Date('2026-03-05'), venue: 'Rosa Hall', venueAddress: '78 Rosa Blvd, Miami, FL', status: 'confirmed' } });

  // Create proposals
  await prisma.proposal.create({
    data: {
      projectId: wedding.id,
      name: 'Morrison Wedding - Full Package',
      status: 'accepted',
      subtotal: 12500,
      taxRate: 8.25,
      taxAmount: 1031.25,
      total: 12500,
      depositPct: 50,
      depositAmt: 6250,
      sentAt: new Date('2026-01-15'),
      signedAt: new Date('2026-01-16'),
      items: {
        create: [
          { itemId: items[0].id, quantity: 150, unitPrice: 8.50, totalPrice: 1275, sortOrder: 0 },
          { itemId: items[2].id, quantity: 20, unitPrice: 25, totalPrice: 500, sortOrder: 1 },
          { itemId: items[5].id, quantity: 20, unitPrice: 12, totalPrice: 240, sortOrder: 2 },
          { itemId: items[8].id, quantity: 4, unitPrice: 150, totalPrice: 600, sortOrder: 3 },
          { itemId: items[10].id, quantity: 1, unitPrice: 2500, totalPrice: 2500, sortOrder: 4 },
        ],
      },
    },
  });

  // Create payments
  await prisma.payment.create({ data: { projectId: wedding.id, clientId: sarah.id, amount: 6250, method: 'card', status: 'completed', type: 'deposit', reference: 'ch_3Nk...', paidAt: new Date('2026-02-12') } });
  await prisma.payment.create({ data: { projectId: wedding.id, clientId: sarah.id, amount: 6250, method: 'card', status: 'pending', type: 'payment', dueDate: new Date('2026-02-16') } });
  await prisma.payment.create({ data: { projectId: gala.id, clientId: techcorp.id, amount: 14450, method: 'transfer', status: 'completed', type: 'deposit', reference: 'wire-2026-001', paidAt: new Date('2026-01-25') } });
  await prisma.payment.create({ data: { projectId: gala.id, clientId: techcorp.id, amount: 14450, method: 'transfer', status: 'pending', type: 'payment', dueDate: new Date('2026-02-20') } });

  // Create logistics
  await prisma.logistics.create({ data: { projectId: wedding.id, type: 'delivery', status: 'scheduled', date: new Date('2026-02-18'), timeSlot: '8:00 AM - 10:00 AM', address: '123 Main St, Boston, MA', crew: 'Dave Wilson,Tom Baker', vehicle: 'Truck #1 - Ford F-650', sortOrder: 0 } });
  await prisma.logistics.create({ data: { projectId: wedding.id, type: 'setup', status: 'scheduled', date: new Date('2026-02-18'), timeSlot: '10:00 AM - 12:00 PM', address: '123 Main St, Boston, MA', crew: 'Dave Wilson,Tom Baker', vehicle: 'Truck #1 - Ford F-650', sortOrder: 1, notes: 'Tent needs to be up before chairs arrive' } });

  // Create activities
  await prisma.activity.create({ data: { userId: john.id, type: 'payment_received', message: 'Payment of $6,250 received from Sarah Morrison' } });
  await prisma.activity.create({ data: { userId: john.id, type: 'proposal_sent', message: 'Proposal sent to Mike Johnson for Birthday Party' } });
  await prisma.activity.create({ data: { type: 'inventory_returned', message: '5 Gold Chiavari Chairs returned from Adams event' } });

  console.log('Seed data created successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
