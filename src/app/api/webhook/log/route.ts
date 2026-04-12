import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/webhook/log
// Returns all webhook logs for debugging
export async function GET() {
  try {
    const logs = await db.webhookLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    return NextResponse.json({ logs });
  } catch (error) {
    console.error('Error fetching webhook logs:', error);
    return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 });
  }
}

// POST /api/webhook/log
// Create a test booking to verify the flow
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'test-booking') {
      // Send a test booking to the telegram webhook endpoint
      const testData = {
        patientName: 'مريض تجريبي',
        phone: '0990000000',
        date: body.date || new Date().toISOString().split('T')[0],
        time: body.time || '10:00',
        telegramChatId: 'test_chat_id',
      };

      // Call the webhook internally
      const webhookUrl = new URL('/api/webhook/telegram', request.url);
      const response = await fetch(webhookUrl.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(testData),
      });

      const result = await response.json();

      // Save a log entry
      await db.webhookLog.create({
        data: {
          source: 'test',
          action: 'booking_request',
          payload: JSON.stringify(testData),
          response: JSON.stringify(result),
          status: result.success ? 'success' : 'error',
          bookingId: result.bookingId || null,
        },
      });

      return NextResponse.json({
        success: true,
        testBooking: testData,
        webhookResponse: result,
      });
    }

    if (action === 'clear-logs') {
      await db.webhookLog.deleteMany({});
      return NextResponse.json({ success: true, message: 'تم حذف جميع السجلات' });
    }

    return NextResponse.json({ error: 'إجراء غير معروف' }, { status: 400 });
  } catch (error) {
    console.error('Error in webhook log:', error);
    return NextResponse.json({ error: 'حدث خطأ' }, { status: 500 });
  }
}
