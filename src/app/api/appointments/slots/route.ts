import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/appointments/slots?date=YYYY-MM-DD
// Returns available appointment slots for a specific date
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');

    if (!date) {
      return NextResponse.json(
        { error: 'يرجى تحديد التاريخ (date parameter required)' },
        { status: 400 }
      );
    }

    // Parse the date to get day of week (0=Sunday, 1=Monday, ..., 6=Saturday)
    const dateObj = new Date(date + 'T00:00:00');
    const dayOfWeek = dateObj.getDay();

    // 1. Get clinic working hours for this day of week
    const availableSlots = await db.availableSlot.findMany({
      where: { dayOfWeek, isActive: true },
    });

    if (availableSlots.length === 0) {
      return NextResponse.json({
        date,
        dayOfWeek,
        dayName: getDayNameAr(dayOfWeek),
        isWorkingDay: false,
        slots: [],
        message: 'العيادة لا تعمل في هذا اليوم',
      });
    }

    // 2. Get already booked appointments for this date
    const bookedAppointments = await db.appointment.findMany({
      where: {
        date,
        status: { in: ['confirmed'] },
      },
    });

    // 3. Get pending appointments for this date (also blocked)
    const pendingAppointments = await db.pendingAppointment.findMany({
      where: {
        date,
        status: 'pending',
      },
    });

    // 4. Generate all possible time slots and filter out booked ones
    const allSlots: string[] = [];
    for (const slot of availableSlots) {
      const start = timeToMinutes(slot.startTime);
      const end = timeToMinutes(slot.endTime);
      const duration = slot.slotDuration;

      for (let t = start; t < end; t += duration) {
        const timeStr = minutesToTime(t);
        const endTimeStr = minutesToTime(t + duration);

        // Check if this slot is already booked
        const isBooked = bookedAppointments.some((apt) => {
          const aptStart = timeToMinutes(apt.time);
          return aptStart === t;
        });

        const isPending = pendingAppointments.some((apt) => {
          const aptStart = timeToMinutes(apt.time);
          return aptStart === t;
        });

        if (!isBooked && !isPending) {
          allSlots.push(timeStr);
        }
      }
    }

    return NextResponse.json({
      date,
      dayOfWeek,
      dayName: getDayNameAr(dayOfWeek),
      isWorkingDay: true,
      slots: allSlots,
      workingHours: availableSlots.map((s) => ({
        start: s.startTime,
        end: s.endTime,
        slotDuration: s.slotDuration,
      })),
    });
  } catch (error) {
    console.error('Error fetching available slots:', error);
    return NextResponse.json(
      { error: 'حدث خطأ أثناء جلب الأوقات المتاحة' },
      { status: 500 }
    );
  }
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

function getDayNameAr(day: number): string {
  const days = [
    'الأحد',
    'الإثنين',
    'الثلاثاء',
    'الأربعاء',
    'الخميس',
    'الجمعة',
    'السبت',
  ];
  return days[day] || '';
}
