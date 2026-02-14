import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const category = searchParams.get('category');
  const search = searchParams.get('search');

  const items = await prisma.inventoryItem.findMany({
    where: {
      ...(category && { category: { name: category } }),
      ...(search && {
        OR: [
          { name: { contains: search } },
          { sku: { contains: search } },
        ],
      }),
    },
    include: { category: true },
    orderBy: { name: 'asc' },
  });

  return NextResponse.json(items);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const item = await prisma.inventoryItem.create({
    data: {
      name: body.name,
      description: body.description,
      sku: body.sku,
      categoryId: body.categoryId,
      quantity: body.quantity,
      availableQty: body.quantity,
      price: body.price,
      replaceCost: body.replaceCost,
      condition: body.condition || 'excellent',
      status: 'available',
    },
    include: { category: true },
  });

  return NextResponse.json(item, { status: 201 });
}
