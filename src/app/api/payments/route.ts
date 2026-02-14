import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const status = searchParams.get('status');
  const projectId = searchParams.get('projectId');

  const payments = await prisma.payment.findMany({
    where: {
      ...(status && { status }),
      ...(projectId && { projectId }),
    },
    include: {
      project: true,
      client: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(payments);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const payment = await prisma.payment.create({
    data: {
      projectId: body.projectId,
      clientId: body.clientId,
      amount: body.amount,
      method: body.method || 'card',
      status: body.status || 'pending',
      type: body.type || 'payment',
      reference: body.reference,
      notes: body.notes,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      paidAt: body.paidAt ? new Date(body.paidAt) : null,
    },
    include: { project: true, client: true },
  });

  return NextResponse.json(payment, { status: 201 });
}
