import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const status = searchParams.get('status');
  const search = searchParams.get('search');

  const projects = await prisma.project.findMany({
    where: {
      ...(status && { status }),
      ...(search && {
        OR: [
          { name: { contains: search } },
          { client: { name: { contains: search } } },
        ],
      }),
    },
    include: {
      client: true,
      user: true,
      proposals: true,
      payments: true,
    },
    orderBy: { eventDate: 'asc' },
  });

  return NextResponse.json(projects);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const project = await prisma.project.create({
    data: {
      name: body.name,
      clientId: body.clientId,
      userId: body.userId,
      eventDate: new Date(body.eventDate),
      eventEndDate: body.eventEndDate ? new Date(body.eventEndDate) : null,
      venue: body.venue,
      venueAddress: body.venueAddress,
      status: 'inquiry',
      notes: body.notes,
    },
    include: { client: true, user: true },
  });

  return NextResponse.json(project, { status: 201 });
}
