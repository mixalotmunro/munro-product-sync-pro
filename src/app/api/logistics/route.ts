import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const date = searchParams.get('date');
  const projectId = searchParams.get('projectId');

  const logistics = await prisma.logistics.findMany({
    where: {
      ...(projectId && { projectId }),
      ...(date && { date: new Date(date) }),
    },
    include: { project: true },
    orderBy: [{ date: 'asc' }, { sortOrder: 'asc' }],
  });

  return NextResponse.json(logistics);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const entry = await prisma.logistics.create({
    data: {
      projectId: body.projectId,
      type: body.type || 'delivery',
      status: 'scheduled',
      date: new Date(body.date),
      timeSlot: body.timeSlot,
      address: body.address,
      crew: body.crew,
      vehicle: body.vehicle,
      notes: body.notes,
    },
    include: { project: true },
  });

  return NextResponse.json(entry, { status: 201 });
}
