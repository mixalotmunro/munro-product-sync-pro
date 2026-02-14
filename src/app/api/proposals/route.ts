import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const status = searchParams.get('status');
  const projectId = searchParams.get('projectId');

  const proposals = await prisma.proposal.findMany({
    where: {
      ...(status && { status }),
      ...(projectId && { projectId }),
    },
    include: {
      project: { include: { client: true } },
      items: { include: { item: true }, orderBy: { sortOrder: 'asc' } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(proposals);
}

export async function POST(request: NextRequest) {
  const body = await request.json();

  const proposal = await prisma.proposal.create({
    data: {
      projectId: body.projectId,
      name: body.name,
      status: 'draft',
      subtotal: body.subtotal || 0,
      taxRate: body.taxRate || 0,
      taxAmount: body.taxAmount || 0,
      discount: body.discount || 0,
      total: body.total || 0,
      depositPct: body.depositPct || 50,
      depositAmt: body.depositAmt || 0,
      terms: body.terms,
      items: body.items
        ? {
            create: body.items.map((item: any, index: number) => ({
              itemId: item.itemId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              totalPrice: item.quantity * item.unitPrice,
              sortOrder: index,
            })),
          }
        : undefined,
    },
    include: {
      project: { include: { client: true } },
      items: { include: { item: true } },
    },
  });

  return NextResponse.json(proposal, { status: 201 });
}
