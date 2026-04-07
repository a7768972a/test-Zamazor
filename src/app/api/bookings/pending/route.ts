import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/bookings/pending
// List all pending appointments for the doctor
export async function GET() {
  try {
    const pending = await db.pendingAppointment.findMany({
      where: { status: 'pending' },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ bookings: pending });
  } catch (error) {
    console.error('Error fetching pending bookings:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب الحجوزات المعلقة' },
      { status: 500 }
    );
  }
}
