import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/webhook/telegram
// Receives booking requests from n8n (when AI Agent confirms a booking)
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const { patientName, phone, date, time, duration, notes, telegramChatId } = body;

    // Validate required fields
    if (!patientName || !phone || !date || !time) {
      return NextResponse.json(
        { error: 'البيانات غير مكتملة. مطلوب: patientName, phone, date, time' },
        { status: 400 }
      );
    }

    // Check if the slot is still available
    const existingAppointment = await db.appointment.findFirst({
      where: { date, time, status: 'confirmed' },
    });

    if (existingAppointment) {
      return NextResponse.json(
        {
          error: 'هذا الموعد محجوز مسبقاً',
          availableSlots: await getAvailableSlots(date),
        },
        { status: 409 }
      );
    }

    // Check for pending appointment at same slot
    const existingPending = await db.pendingAppointment.findFirst({
      where: { date, time, status: 'pending' },
    });

    if (existingPending) {
      return NextResponse.json(
        {
          error: 'هذا الموعد قيد الانتظار مسبقاً',
          availableSlots: await getAvailableSlots(date),
        },
        { status: 409 }
      );
    }

    // Create pending appointment (waiting for doctor approval)
    const pending = await db.pendingAppointment.create({
      data: {
        patientName,
        phone,
        date,
        time,
        duration: duration || 30,
        notes: notes || '',
        telegramChatId: telegramChatId || null,
        status: 'pending',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'تم استلام طلب الحجز بنجاح. في انتظار تأكيد الطبيب.',
      bookingId: pending.id,
      status: 'pending',
    });
  } catch (error) {
    console.error('Error in telegram webhook:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء معالجة الحجز' },
      { status: 500 }
    );
  }
}

async function getAvailableSlots(date: string): Promise<string[]> {
  const dateObj = new Date(date + 'T00:00:00');
  const dayOfWeek = dateObj.getDay();

  const availableSlots = await db.availableSlot.findMany({
    where: { dayOfWeek, isActive: true },
  });

  const booked = await db.appointment.findMany({
    where: { date, status: 'confirmed' },
  });

  const pending = await db.pendingAppointment.findMany({
    where: { date, status: 'pending' },
  });

  const allSlots: string[] = [];
  for (const slot of availableSlots) {
    const start = timeToMinutes(slot.startTime);
    const end = timeToMinutes(slot.endTime);

    for (let t = start; t < end; t += slot.slotDuration) {
      const isBooked = booked.some((a) => timeToMinutes(a.time) === t);
      const isPending = pending.some((a) => timeToMinutes(a.time) === t);

      if (!isBooked && !isPending) {
        allSlots.push(minutesToTime(t));
      }
    }
  }

  return allSlots;
}

function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}
