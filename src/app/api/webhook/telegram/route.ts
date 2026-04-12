import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/webhook/telegram
// Receives booking requests from n8n (when AI Agent confirms a booking)
export async function POST(request: Request) {
  let body: Record<string, unknown> = {};
  let logId = '';

  try {
    body = await request.json();
    const { patientName, phone, date, time, duration, notes, telegramChatId } = body as Record<string, unknown>;

    console.log('📩 Webhook received:', JSON.stringify(body, null, 2));

    // Validate required fields
    if (!patientName || !phone || !date || !time) {
      const errorResp = { error: 'البيانات غير مكتملة. مطلوب: patientName, phone, date, time', received: { patientName, phone, date, time } };
      await saveLog('telegram', 'booking_request', body, errorResp, 'error');
      return NextResponse.json(errorResp, { status: 400 });
    }

    // Check if the slot is still available
    const existingAppointment = await db.appointment.findFirst({
      where: { date: date as string, time: time as string, status: 'confirmed' },
    });

    if (existingAppointment) {
      const errorResp = { error: 'هذا الموعد محجوز مسبقاً', availableSlots: await getAvailableSlots(date as string) };
      await saveLog('telegram', 'booking_request', body, errorResp, 'error');
      return NextResponse.json(errorResp, { status: 409 });
    }

    // Check for pending appointment at same slot
    const existingPending = await db.pendingAppointment.findFirst({
      where: { date: date as string, time: time as string, status: 'pending' },
    });

    if (existingPending) {
      const errorResp = { error: 'هذا الموعد قيد الانتظار مسبقاً', availableSlots: await getAvailableSlots(date as string) };
      await saveLog('telegram', 'booking_request', body, errorResp, 'error');
      return NextResponse.json(errorResp, { status: 409 });
    }

    // Create pending appointment (waiting for doctor approval)
    const pending = await db.pendingAppointment.create({
      data: {
        patientName: patientName as string,
        phone: phone as string,
        date: date as string,
        time: time as string,
        duration: (duration as number) || 30,
        notes: (notes as string) || '',
        telegramChatId: (telegramChatId as string) || null,
        status: 'pending',
      },
    });

    console.log('✅ Pending appointment created:', pending.id);

    const successResp = {
      success: true,
      message: 'تم استلام طلب الحجز بنجاح. في انتظار تأكيد الطبيب.',
      bookingId: pending.id,
      status: 'pending',
    };

    await saveLog('telegram', 'booking_request', body, successResp, 'success', pending.id);

    return NextResponse.json(successResp);
  } catch (error) {
    console.error('❌ Error in telegram webhook:', error);
    const errorResp = { error: 'حدث خطأ أثناء معالجة الحجز', details: String(error) };
    await saveLog('telegram', 'booking_request', body, errorResp, 'error');
    return NextResponse.json(errorResp, { status: 500 });
  }
}

// GET /api/webhook/telegram
// Test endpoint - returns info about the webhook
export async function GET() {
  try {
    const pendingCount = await db.pendingAppointment.count({ where: { status: 'pending' } });
    const totalLogs = await db.webhookLog.count();
    const recentLogs = await db.webhookLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    return NextResponse.json({
      status: 'webhook_active',
      message: 'نقطة نهاية الويبهوك تعمل بنجاح ✅',
      pendingBookingsCount: pendingCount,
      totalWebhookCalls: totalLogs,
      recentLogs,
    });
  } catch (error) {
    return NextResponse.json({ status: 'error', error: String(error) }, { status: 500 });
  }
}

async function saveLog(
  source: string,
  action: string,
  payload: Record<string, unknown>,
  response: Record<string, unknown>,
  status: string,
  bookingId?: string
) {
  try {
    await db.webhookLog.create({
      data: {
        source,
        action,
        payload: JSON.stringify(payload),
        response: JSON.stringify(response),
        status,
        bookingId: bookingId || null,
      },
    });
  } catch (logError) {
    console.error('Failed to save webhook log:', logError);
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
