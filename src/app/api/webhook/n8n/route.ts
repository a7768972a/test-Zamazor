import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/webhook/n8n
// Receives booking requests from n8n - this is the URL the user configured in n8n
// It's flexible and accepts various field formats
export async function POST(request: Request) {
  let body: Record<string, unknown> = {};

  try {
    body = await request.json();

    // Log the raw incoming request for debugging
    console.log('📩 n8n webhook received:', JSON.stringify(body, null, 2));

    // n8n might send data in different formats, let's be flexible:
    // Try multiple field name variations
    const patientName =
      (body.patientName as string) ||
      (body.patient_name as string) ||
      (body.name as string) ||
      (body.userName as string) ||
      (body.fullname as string) ||
      '';

    const phone =
      (body.phone as string) ||
      (body.phoneNumber as string) ||
      (body.phone_number as string) ||
      (body.mobile as string) ||
      '';

    const date =
      (body.date as string) ||
      (body.appointmentDate as string) ||
      (body.appointment_date as string) ||
      (body.bookingDate as string) ||
      '';

    const time =
      (body.time as string) ||
      (body.appointmentTime as string) ||
      (body.appointment_time as string) ||
      (body.bookingTime as string) ||
      (body.slot as string) ||
      '';

    const duration =
      (body.duration as number) ||
      (body.slotDuration as number) ||
      30;

    const notes =
      (body.notes as string) ||
      (body.note as string) ||
      (body.description as string) ||
      (body.reason as string) ||
      '';

    const telegramChatId =
      (body.telegramChatId as string) ||
      (body.chat_id as string) ||
      (body.chatId as string) ||
      null;

    // Validate required fields
    if (!patientName || !phone || !date || !time) {
      const errorMsg = `البيانات غير مكتملة. المطلوب: patientName, phone, date, time. الواصل: ${JSON.stringify({ patientName, phone, date, time })}`;
      console.error('❌ n8n webhook validation failed:', errorMsg);

      await saveLog('n8n', 'booking_request', body, { error: errorMsg }, 'error');

      return NextResponse.json(
        {
          success: false,
          error: errorMsg,
          receivedFields: Object.keys(body),
          hint: 'تأكد أن البيانات تحتوي على: patientName, phone, date, time',
        },
        { status: 400 }
      );
    }

    // Check if the slot is still available
    const existingAppointment = await db.appointment.findFirst({
      where: { date, time, status: 'confirmed' },
    });

    if (existingAppointment) {
      const errorResp = {
        success: false,
        error: 'هذا الموعد محجوز مسبقاً',
        availableSlots: await getAvailableSlots(date),
      };
      await saveLog('n8n', 'booking_request', body, errorResp, 'error');
      return NextResponse.json(errorResp, { status: 409 });
    }

    // Check for pending appointment at same slot
    const existingPending = await db.pendingAppointment.findFirst({
      where: { date, time, status: 'pending' },
    });

    if (existingPending) {
      const errorResp = {
        success: false,
        error: 'هذا الموعد قيد الانتظار مسبقاً',
        availableSlots: await getAvailableSlots(date),
      };
      await saveLog('n8n', 'booking_request', body, errorResp, 'error');
      return NextResponse.json(errorResp, { status: 409 });
    }

    // Create pending appointment
    const pending = await db.pendingAppointment.create({
      data: {
        patientName,
        phone,
        date,
        time,
        duration,
        notes,
        telegramChatId,
        status: 'pending',
      },
    });

    console.log(`✅ Pending appointment created from n8n: ${pending.id} - ${patientName} - ${date} ${time}`);

    const successResp = {
      success: true,
      message: 'تم استلام طلب الحجز بنجاح. في انتظار تأكيد الطبيب.',
      bookingId: pending.id,
      status: 'pending',
    };

    await saveLog('n8n', 'booking_request', body, successResp, 'success', pending.id);

    return NextResponse.json(successResp);
  } catch (error) {
    console.error('❌ Error in n8n webhook:', error);

    const errorResp = {
      success: false,
      error: 'حدث خطأ أثناء معالجة الحجز',
      details: String(error),
    };

    await saveLog('n8n', 'booking_request', body, errorResp, 'error');

    return NextResponse.json(errorResp, { status: 500 });
  }
}

// GET /api/webhook/n8n
// Health check endpoint
export async function GET() {
  try {
    const pendingCount = await db.pendingAppointment.count({ where: { status: 'pending' } });
    const totalLogs = await db.webhookLog.count({ where: { source: 'n8n' } });

    return NextResponse.json({
      status: 'n8n_webhook_active',
      message: 'نقطة نهاية n8n تعمل بنجاح ✅',
      pendingBookingsCount: pendingCount,
      totalN8nCalls: totalLogs,
      hint: 'أرسل POST request مع: patientName, phone, date, time',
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
