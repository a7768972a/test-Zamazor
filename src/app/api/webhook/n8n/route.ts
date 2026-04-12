import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/webhook/n8n
// Receives booking requests from n8n
// Supports BOTH formats:
//   1. JSON Object: { "patientName": "...", "phone": "...", "date": "...", "time": "..." }
//   2. Array of strings (n8n HTTP Request body fields): ["Name :أحمد", "Phone Number :099", "Date :2025-07-25", "Time :10:00", "Issue :كشف"]
export async function POST(request: Request) {
  let rawBody: unknown = {};

  try {
    rawBody = await request.json();

    // Log the raw incoming request
    console.log('📩 n8n webhook received:', JSON.stringify(rawBody, null, 2));

    // ============================================================
    // PARSE: Support multiple formats
    // ============================================================
    let patientName = '';
    let phone = '';
    let date = '';
    let time = '';
    let notes = '';
    let telegramChatId: string | null = null;

    if (Array.isArray(rawBody)) {
      // Format: ["Name :أحمد", "Phone Number :099", "Date :2025-07-25", "Time :10:00", "Issue :كشف"]
      for (const item of rawBody) {
        const str = String(item).trim();

        // Split on first ":" only (value might contain colons)
        const colonIdx = str.indexOf(':');
        if (colonIdx === -1) continue;

        const key = str.slice(0, colonIdx).trim().toLowerCase();
        const value = str.slice(colonIdx + 1).trim();

        if (key.includes('name') || key.includes('اسم') || key === 'الاسم') {
          patientName = value;
        } else if (key.includes('phone') || key.includes('mobile') || key.includes('رقم') || key.includes('هاتف')) {
          phone = value;
        } else if (key.includes('date') || key.includes('تاريخ') || key === 'التاريخ') {
          date = value;
        } else if (key.includes('time') || key.includes('وقت') || key === 'الوقت') {
          time = value;
        } else if (key.includes('issue') || key.includes('note') || key.includes('reason') || key.includes('ملاحظ') || key.includes('وصف')) {
          notes = value;
        } else if (key.includes('chat') || key.includes('telegram')) {
          telegramChatId = value;
        }
      }

      console.log('📦 Parsed from array:', { patientName, phone, date, time, notes });

    } else if (typeof rawBody === 'object' && rawBody !== null) {
      // Format: { "patientName": "...", "phone": "...", ... }
      const body = rawBody as Record<string, unknown>;

      patientName =
        String(body.patientName || '') ||
        String(body.patient_name || '') ||
        String(body.name || '') ||
        String(body.userName || '') ||
        String(body.fullname || '');

      phone =
        String(body.phone || '') ||
        String(body.phoneNumber || '') ||
        String(body.phone_number || '') ||
        String(body.mobile || '');

      date =
        String(body.date || '') ||
        String(body.appointmentDate || '') ||
        String(body.appointment_date || '') ||
        String(body.bookingDate || '');

      time =
        String(body.time || '') ||
        String(body.appointmentTime || '') ||
        String(body.appointment_time || '') ||
        String(body.slot || '');

      notes =
        String(body.notes || '') ||
        String(body.note || '') ||
        String(body.description || '') ||
        String(body.reason || '') ||
        String(body.issue || '');

      telegramChatId =
        String(body.telegramChatId || body.chat_id || body.chatId || '') || null;
    }

    // ============================================================
    // VALIDATE
    // ============================================================
    if (!patientName || !phone || !date || !time) {
      const errorMsg = 'البيانات غير مكتملة';
      const details = { patientName: patientName || '(فارغ)', phone: phone ? '✓' : '(فارغ)', date: date ? '✓' : '(فارغ)', time: time ? '✓' : '(فارغ)' };
      console.error('❌ n8n webhook validation failed:', details);

      await saveLog('n8n', 'booking_request', rawBody, { error: errorMsg, details }, 'error');

      return NextResponse.json({
        success: false,
        error: errorMsg,
        parsed: details,
        receivedRaw: JSON.stringify(rawBody),
      }, { status: 400 });
    }

    // ============================================================
    // CHECK AVAILABILITY
    // ============================================================
    const existingAppointment = await db.appointment.findFirst({
      where: { date, time, status: 'confirmed' },
    });

    if (existingAppointment) {
      const errorResp = { success: false, error: 'هذا الموعد محجوز مسبقاً' };
      await saveLog('n8n', 'booking_request', rawBody, errorResp, 'error');
      return NextResponse.json(errorResp, { status: 409 });
    }

    const existingPending = await db.pendingAppointment.findFirst({
      where: { date, time, status: 'pending' },
    });

    if (existingPending) {
      const errorResp = { success: false, error: 'هذا الموعد قيد الانتظار مسبقاً' };
      await saveLog('n8n', 'booking_request', rawBody, errorResp, 'error');
      return NextResponse.json(errorResp, { status: 409 });
    }

    // ============================================================
    // CREATE PENDING APPOINTMENT
    // ============================================================
    const pending = await db.pendingAppointment.create({
      data: {
        patientName,
        phone,
        date,
        time,
        duration: 30,
        notes,
        telegramChatId,
        status: 'pending',
      },
    });

    console.log(`✅ Booking created: ${pending.id} | ${patientName} | ${date} ${time}`);

    const successResp = {
      success: true,
      message: 'تم استلام طلب الحجز بنجاح. في انتظار تأكيد الطبيب.',
      bookingId: pending.id,
      status: 'pending',
    };

    await saveLog('n8n', 'booking_request', rawBody, successResp, 'success', pending.id);

    return NextResponse.json(successResp);
  } catch (error) {
    console.error('❌ Error in n8n webhook:', error);

    const errorResp = {
      success: false,
      error: 'حدث خطأ أثناء معالجة الحجز',
      details: String(error),
    };

    await saveLog('n8n', 'booking_request', rawBody, errorResp, 'error');

    return NextResponse.json(errorResp, { status: 500 });
  }
}

// GET /api/webhook/n8n
export async function GET() {
  try {
    const pendingCount = await db.pendingAppointment.count({ where: { status: 'pending' } });
    const totalLogs = await db.webhookLog.count({ where: { source: 'n8n' } });

    return NextResponse.json({
      status: 'n8n_webhook_active',
      message: 'نقطة نهاية n8n تعمل بنجاح ✅',
      pendingBookingsCount: pendingCount,
      totalN8nCalls: totalLogs,
      supportedFormats: [
        'JSON Object: { "patientName": "...", "phone": "...", "date": "...", "time": "..." }',
        'Array: ["Name :أحمد", "Phone Number :099", "Date :2025-07-25", "Time :10:00"]',
      ],
    });
  } catch (error) {
    return NextResponse.json({ status: 'error', error: String(error) }, { status: 500 });
  }
}

async function saveLog(
  source: string,
  action: string,
  payload: unknown,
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
