import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// POST /api/bookings/pending/[id]
// Accept or reject a pending booking
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { action, rejectReason } = body;

    const booking = await db.pendingAppointment.findUnique({
      where: { id },
    });

    if (!booking) {
      return NextResponse.json(
        { error: 'الحجز غير موجود' },
        { status: 404 }
      );
    }

    if (booking.status !== 'pending') {
      return NextResponse.json(
        { error: 'تم معالجة هذا الحجز مسبقاً' },
        { status: 400 }
      );
    }

    if (action === 'accept') {
      // Create a confirmed appointment
      const appointment = await db.appointment.create({
        data: {
          patientName: booking.patientName,
          phone: booking.phone,
          date: booking.date,
          time: booking.time,
          duration: booking.duration,
          notes: booking.notes,
          status: 'confirmed',
          source: 'telegram',
          telegramChatId: booking.telegramChatId,
        },
      });

      // Update pending booking status
      await db.pendingAppointment.update({
        where: { id },
        data: { status: 'accepted' },
      });

      return NextResponse.json({
        success: true,
        action: 'accepted',
        appointment,
        telegramChatId: booking.telegramChatId,
        message: `✅ تم تأكيد الموعد بنجاح!\nالاسم: ${booking.patientName}\nالتاريخ: ${booking.date}\nالوقت: ${booking.time}\nالحالة: مؤكد`,
      });
    }

    if (action === 'reject') {
      await db.pendingAppointment.update({
        where: { id },
        data: {
          status: 'rejected',
          rejectReason: rejectReason || 'عذراً، لا يمكن تأكيد الموعد في هذا الوقت.',
        },
      });

      return NextResponse.json({
        success: true,
        action: 'rejected',
        telegramChatId: booking.telegramChatId,
        message: `❌ تم رفض طلب الحجز.\nالاسم: ${booking.patientName}\nالتاريخ: ${booking.date}\nالوقت: ${booking.time}\nالسبب: ${rejectReason || 'عذراً، لا يمكن تأكيد الموعد في هذا الوقت.'}`,
      });
    }

    return NextResponse.json(
      { error: 'إجراء غير معروف. استخدم accept أو reject' },
      { status: 400 }
    );
  } catch (error) {
    console.error('Error processing booking:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء معالجة الحجز' },
      { status: 500 }
    );
  }
}
