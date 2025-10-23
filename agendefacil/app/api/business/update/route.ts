import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromToken } from '@/lib/auth';

export async function PATCH(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json(
        { error: 'Token não fornecido' },
        { status: 401 }
      );
    }

    const user = await getUserFromToken(token);

    if (!user || user.role !== 'ADMIN' || !user.businessId) {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 403 }
      );
    }

    const { name, whatsappContact, colorHex } = await request.json();

    const business = await prisma.business.update({
      where: { id: user.businessId },
      data: {
        ...(name && { name }),
        ...(whatsappContact && { whatsappContact }),
        ...(colorHex && { colorHex }),
      },
    });

    return NextResponse.json({ business });
  } catch (error) {
    console.error('Update business error:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar negócio' },
      { status: 500 }
    );
  }
}
