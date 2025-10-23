import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getUserFromToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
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

    if (!user || user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Não autorizado' },
        { status: 403 }
      );
    }

    const appointments = await prisma.appointment.findMany({
      where: { businessId: user.businessId! },
      include: { service: true },
      orderBy: { startTime: 'desc' },
    });

    return NextResponse.json({ appointments });
  } catch (error) {
    console.error('Get appointments error:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar agendamentos' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { businessId, clientName, clientPhone, serviceId, startTime } = await request.json();

    if (!businessId || !clientName || !clientPhone || !serviceId || !startTime) {
      return NextResponse.json(
        { error: 'Todos os campos são obrigatórios' },
        { status: 400 }
      );
    }

    const appointment = await prisma.appointment.create({
      data: {
        businessId,
        clientName,
        clientPhone,
        serviceId,
        startTime: new Date(startTime),
        status: 'PENDING',
      },
      include: { service: true, business: true },
    });

    return NextResponse.json({ appointment });
  } catch (error) {
    console.error('Create appointment error:', error);
    return NextResponse.json(
      { error: 'Erro ao criar agendamento' },
      { status: 500 }
    );
  }
}
