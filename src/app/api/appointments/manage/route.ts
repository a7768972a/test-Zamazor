import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/appointments/manage
// Create or list appointments (for manual use)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, ...data } = body;

    if (action === 'create-slot') {
      // Create a new available slot configuration
      const slot = await db.availableSlot.create({
        data: {
          dayOfWeek: data.dayOfWeek,
          startTime: data.startTime,
          endTime: data.endTime,
          slotDuration: data.slotDuration || 30,
          isActive: true,
        },
      });
      return NextResponse.json({ success: true, slot });
    }

    if (action === 'delete-slot') {
      await db.availableSlot.delete({ where: { id: data.id } });
      return NextResponse.json({ success: true });
    }

    if (action === 'get-slots') {
      const slots = await db.availableSlot.findMany({
        orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
      });
      return NextResponse.json({ slots });
    }

    if (action === 'create-appointment') {
      const appointment = await db.appointment.create({
        data: {
          patientName: data.patientName,
          phone: data.phone,
          date: data.date,
          time: data.time,
          duration: data.duration || 30,
          notes: data.notes || '',
          status: 'confirmed',
          source: data.source || 'manual',
        },
      });
      return NextResponse.json({ success: true, appointment });
    }

    if (action === 'list-appointments') {
      const appointments = await db.appointment.findMany({
        where: data.date ? { date: data.date } : undefined,
        orderBy: [{ date: 'desc' }, { time: 'asc' }],
        take: 50,
      });
      return NextResponse.json({ appointments });
    }

    return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 });
  } catch (error) {
    console.error('Error in appointment manage:', error);
    return NextResponse.json(
      { error: 'حدث خطأ' },
      { status: 500 }
    );
  }
}
