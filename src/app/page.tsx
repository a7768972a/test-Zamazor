'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Plus,
  Trash2,
  RefreshCw,
  Send,
  Settings,
  Users,
  Stethoscope,
  Bot,
  ChevronDown,
  ChevronUp,
  Loader2,
  ExternalLink,
  Activity,
  Zap,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Toaster, toast } from 'sonner';

// ============================================================
// Types
// ============================================================
interface PendingBooking {
  id: string;
  patientName: string;
  phone: string;
  date: string;
  time: string;
  duration: number;
  notes: string;
  status: string;
  telegramChatId: string | null;
  createdAt: string;
}

interface Appointment {
  id: string;
  patientName: string;
  phone: string;
  date: string;
  time: string;
  duration: number;
  status: string;
  notes: string;
  source: string;
  createdAt: string;
}

interface SlotConfig {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDuration: number;
  isActive: boolean;
}

interface WebhookLogEntry {
  id: string;
  source: string;
  action: string;
  payload: string;
  response: string;
  status: string;
  bookingId: string | null;
  createdAt: string;
}

// n8n guide strings (defined as constants to avoid JSX parsing issues)
const N8N_SLOT_URL = 'https://YOUR-DOMAIN/api/appointments/slots?date={{' + '$' + 'json.date}}';
const N8N_BOOK_URL = 'https://YOUR-DOMAIN/api/webhook/telegram';
const N8N_BOOK_BODY = '{\n  "patientName": "{{' + '$' + 'json.patientName}}",\n  "phone": "{{' + '$' + 'json.phone}}",\n  "date": "{{' + '$' + 'json.date}}",\n  "time": "{{' + '$' + 'json.time}}",\n  "telegramChatId": "{{$(\'Telegram Trigger\').item.json.message.chat.id}}"\n}';
const N8N_CHAT_ID = '{{ ' + '$' + 'json.message.chat.id }}';
const N8N_OUTPUT = '{{ ' + '$' + 'json.output }}';

const DAY_NAMES_AR = [
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

// ============================================================
// Main Page
// ============================================================
export default function Home() {
  const [activeTab, setActiveTab] = useState('pending');

  return (
    <div dir="rtl" className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex flex-col">
      <Toaster position="top-center" richColors />

      {/* Header */}
      <header className="bg-white border-b shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 p-2 rounded-xl">
              <Stethoscope className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-800">
                عيادة الأسنان - لوحة التحكم
              </h1>
              <p className="text-xs text-slate-500">إدارة المواعيد والحجوزات</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
              <Bot className="w-3 h-3 ml-1" />
              Telegram Bot
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 mb-6 bg-white shadow-sm border">
            <TabsTrigger value="pending" className="flex items-center gap-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
              <AlertTriangle className="w-4 h-4" />
              <span className="hidden sm:inline">حجوزات معلقة</span>
              <span className="sm:hidden">معلقة</span>
            </TabsTrigger>
            <TabsTrigger value="appointments" className="flex items-center gap-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
              <CalendarDays className="w-4 h-4" />
              <span className="hidden sm:inline">المواعيد</span>
              <span className="sm:hidden">مواعيد</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2 data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">الإعدادات</span>
              <span className="sm:hidden">إعدادات</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            <PendingBookingsTab />
          </TabsContent>
          <TabsContent value="appointments">
            <AppointmentsTab />
          </TabsContent>
          <TabsContent value="settings">
            <SettingsTab />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center text-sm text-slate-500">
          عيادة الأسنان - نظام إدارة المواعيد © {new Date().getFullYear()}
        </div>
      </footer>
    </div>
  );
}

// ============================================================
// Pending Bookings Tab
// ============================================================
function PendingBookingsTab() {
  const [bookings, setBookings] = useState<PendingBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [webhookLogs, setWebhookLogs] = useState<WebhookLogEntry[]>([]);
  const [testing, setTesting] = useState(false);
  const [showLogs, setShowLogs] = useState(false);
  const [rejectDialog, setRejectDialog] = useState<{ open: boolean; booking: PendingBooking | null; reason: string }>({
    open: false,
    booking: null,
    reason: '',
  });

  const fetchPending = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/bookings/pending');
      const data = await res.json();
      setBookings(data.bookings || []);
    } catch {
      toast.error('خطأ في جلب الحجوزات المعلقة');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await fetch('/api/webhook/log');
      const data = await res.json();
      setWebhookLogs(data.logs || []);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    fetchPending();
    fetchLogs();
    const interval = setInterval(() => {
      fetchPending();
      fetchLogs();
    }, 15000); // refresh every 15s
    return () => clearInterval(interval);
  }, [fetchPending, fetchLogs]);

  const handleAccept = async (booking: PendingBooking) => {
    try {
      const res = await fetch(`/api/bookings/pending/${booking.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'accept' }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`تم تأكيد موعد ${booking.patientName} بنجاح ✅`);
        fetchPending();
      } else {
        toast.error(data.error || 'حدث خطأ');
      }
    } catch {
      toast.error('خطأ في الاتصال');
    }
  };

  const handleReject = async () => {
    if (!rejectDialog.booking || !rejectDialog.reason.trim()) {
      toast.error('يرجى كتابة سبب الرفض');
      return;
    }
    try {
      const res = await fetch(`/api/bookings/pending/${rejectDialog.booking.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reject', rejectReason: rejectDialog.reason }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success(`تم رفض موعد ${rejectDialog.booking.patientName}`);
        setRejectDialog({ open: false, booking: null, reason: '' });
        fetchPending();
        fetchLogs();
      } else {
        toast.error(data.error || 'حدث خطأ');
      }
    } catch {
      toast.error('خطأ في الاتصال');
    }
  };

  const handleTestBooking = async () => {
    try {
      setTesting(true);
      const res = await fetch('/api/webhook/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'test-booking' }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('✅ تم إرسال حجز تجريبي بنجاح! تحقق في الحجوزات المعلقة');
        fetchPending();
        fetchLogs();
      } else {
        toast.error(data.error || 'فشل الاختبار');
      }
    } catch {
      toast.error('خطأ في الاتصال');
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header + Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-amber-100 p-2 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">الحجوزات المعلقة</h2>
            <p className="text-sm text-slate-500">حجوزات من Telegram تنتظر موافقتك</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={handleTestBooking}
            disabled={testing}
            className="border-blue-300 text-blue-700 hover:bg-blue-50"
          >
            {testing ? <Loader2 className="w-4 h-4 ml-1 animate-spin" /> : <Zap className="w-4 h-4 ml-1" />}
            اختبار Webhook
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => { setShowLogs(!showLogs); fetchLogs(); }}
            className="border-purple-300 text-purple-700 hover:bg-purple-50"
          >
            <Activity className="w-4 h-4 ml-1" />
            سجل العمليات ({webhookLogs.length})
          </Button>
          <Button variant="outline" size="sm" onClick={fetchPending} disabled={loading}>
            <RefreshCw className={`w-4 h-4 ml-1 ${loading ? 'animate-spin' : ''}`} />
            تحديث
          </Button>
        </div>
      </div>

      {/* Webhook Logs Panel */}
      {showLogs && (
        <Card className="border-purple-200 bg-purple-50/30">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-600" />
              سجل عمليات Webhook (آخر {webhookLogs.length} طلب)
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            {webhookLogs.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">
                لم يتم استلام أي طلب بعد. اضغط &quot;اختبار Webhook&quot; أو أرسل حجز من n8n.
              </p>
            ) : (
              <div className="max-h-80 overflow-y-auto space-y-2">
                {webhookLogs.map((log) => {
                  let payloadData: Record<string, string> = {};
                  let responseData: Record<string, string> = {};
                  try { payloadData = JSON.parse(log.payload); } catch { /* ignore */ }
                  try { responseData = JSON.parse(log.response); } catch { /* ignore */ }

                  return (
                    <div key={log.id} className={`p-3 rounded-lg border text-xs ${
                      log.status === 'success' ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'
                    }`}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          {log.status === 'success' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-red-600" />
                          )}
                          <Badge variant="outline" className="text-[10px] h-5">
                            {log.source}
                          </Badge>
                          <span className="text-slate-500">{getRelativeTime(log.createdAt)}</span>
                        </div>
                        {log.bookingId && (
                          <span className="text-[10px] text-slate-400 font-mono" dir="ltr">
                            ID: {log.bookingId.slice(0, 8)}...
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                        <div>
                          <span className="text-slate-500 font-medium">الطلب:</span>
                          <div className="bg-white p-1.5 rounded mt-0.5 font-mono" dir="ltr">
                            {payloadData.patientName && <span>👤 {payloadData.patientName} | </span>}
                            {payloadData.date && <span>📅 {payloadData.date} | </span>}
                            {payloadData.time && <span>🕐 {payloadData.time} | </span>}
                            {payloadData.phone && <span>📞 {payloadData.phone}</span>}
                          </div>
                        </div>
                        <div>
                          <span className="text-slate-500 font-medium">الرد:</span>
                          <div className="bg-white p-1.5 rounded mt-0.5">
                            {responseData.success ? (
                              <span className="text-emerald-700">✅ {responseData.message}</span>
                            ) : (
                              <span className="text-red-700">❌ {responseData.error}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {bookings.length === 0 && !loading && (
        <Card className="border-dashed">
          <CardContent className="py-16 text-center">
            <CheckCircle2 className="w-16 h-16 text-emerald-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-600 mb-2">لا توجد حجوزات معلقة</h3>
            <p className="text-sm text-slate-400 mb-4">
              جميع الحجوزات تم معالجتها. الحجوزات الجديدة من Telegram ستظهر هنا تلقائياً.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={handleTestBooking}
              disabled={testing}
              className="border-blue-300 text-blue-700"
            >
              {testing ? <Loader2 className="w-4 h-4 ml-1 animate-spin" /> : <Zap className="w-4 h-4 ml-1" />}
              إرسال حجز تجريبي للاختبار
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
        </div>
      )}

      {/* Booking Cards */}
      <div className="grid gap-4">
        {bookings.map((booking) => (
          <Card key={booking.id} className="border-amber-200 bg-amber-50/30 hover:shadow-md transition-shadow">
            <CardContent className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                {/* Booking Info */}
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-emerald-600" />
                    <span className="font-bold text-slate-800 text-lg">{booking.patientName}</span>
                    <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">
                      <Bot className="w-3 h-3 ml-1" />
                      Telegram
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="flex items-center gap-2 text-sm">
                      <CalendarDays className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-600">{booking.date}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-600">{booking.time}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-slate-400">الهاتف:</span>
                      <span className="text-slate-600" dir="ltr">{booking.phone}</span>
                    </div>
                  </div>

                  {booking.notes && (
                    <p className="text-sm text-slate-500 bg-white p-2 rounded border">
                      📝 {booking.notes}
                    </p>
                  )}

                  <p className="text-xs text-slate-400">
                    وصل قبل {getRelativeTime(booking.createdAt)}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex sm:flex-col gap-2 shrink-0">
                  <Button
                    onClick={() => handleAccept(booking)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white min-w-[120px]"
                  >
                    <CheckCircle2 className="w-4 h-4 ml-1" />
                    قبول
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => setRejectDialog({ open: true, booking, reason: '' })}
                    className="min-w-[120px]"
                  >
                    <XCircle className="w-4 h-4 ml-1" />
                    رفض
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Reject Dialog */}
      <Dialog open={rejectDialog.open} onOpenChange={(open) => !open && setRejectDialog({ ...rejectDialog, open: false })}>
        <DialogContent className="sm:max-w-md" dir="rtl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <XCircle className="w-5 h-5" />
              رفض الحجز
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {rejectDialog.booking && (
              <p className="text-sm text-slate-600">
                رفض حجز <strong>{rejectDialog.booking.patientName}</strong> بتاريخ{' '}
                <strong>{rejectDialog.booking.date}</strong> الساعة <strong>{rejectDialog.booking.time}</strong>
              </p>
            )}
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">
                سبب الرفض (سيتم إرساله للمريض عبر Telegram):
              </label>
              <Textarea
                value={rejectDialog.reason}
                onChange={(e) => setRejectDialog({ ...rejectDialog, reason: e.target.value })}
                placeholder="مثال: الموعد محجوز، يمكنكم الحجز في يوم آخر..."
                className="min-h-[100px]"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setRejectDialog({ open: false, booking: null, reason: '' })}>
                إلغاء
              </Button>
              <Button variant="destructive" onClick={handleReject}>
                <Send className="w-4 h-4 ml-1" />
                رفض وإرسال السبب
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ============================================================
// Appointments Tab
// ============================================================
function AppointmentsTab() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [addDialog, setAddDialog] = useState({
    open: false,
    patientName: '',
    phone: '',
    date: '',
    time: '',
    duration: 30,
    notes: '',
  });

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/appointments/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'list-appointments',
          date: filterDate || undefined,
        }),
      });
      const data = await res.json();
      setAppointments(data.appointments || []);
    } catch {
      toast.error('خطأ في جلب المواعيد');
    } finally {
      setLoading(false);
    }
  }, [filterDate]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const handleCreate = async () => {
    if (!addDialog.patientName || !addDialog.phone || !addDialog.date || !addDialog.time) {
      toast.error('يرجى ملء جميع الحقول المطلوبة');
      return;
    }
    try {
      const res = await fetch('/api/appointments/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create-appointment',
          ...addDialog,
        }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('تم إنشاء الموعد بنجاح ✅');
        setAddDialog({ open: false, patientName: '', phone: '', date: '', time: '', duration: 30, notes: '' });
        fetchAppointments();
      } else {
        toast.error(data.error || 'حدث خطأ');
      }
    } catch {
      toast.error('خطأ في الاتصال');
    }
  };

  const statusColors: Record<string, string> = {
    confirmed: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    completed: 'bg-blue-100 text-blue-700 border-blue-200',
  };

  const statusLabels: Record<string, string> = {
    confirmed: 'مؤكد',
    cancelled: 'ملغي',
    completed: 'مكتمل',
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="bg-emerald-100 p-2 rounded-lg">
            <CalendarDays className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-800">المواعيد المؤكدة</h2>
            <p className="text-sm text-slate-500">جميع المواعيد التي تم تأكيدها</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="w-[160px]"
          />
          {filterDate && (
            <Button variant="ghost" size="sm" onClick={() => setFilterDate('')}>
              عرض الكل
            </Button>
          )}
          <Dialog open={addDialog.open} onOpenChange={(open) => setAddDialog({ ...addDialog, open })}>
            <DialogTrigger asChild>
              <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Plus className="w-4 h-4 ml-1" />
                موعد جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md" dir="rtl">
              <DialogHeader>
                <DialogTitle>إنشاء موعد جديد</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium mb-1 block">اسم المريض *</label>
                  <Input
                    value={addDialog.patientName}
                    onChange={(e) => setAddDialog({ ...addDialog, patientName: e.target.value })}
                    placeholder="اسم المريض"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">رقم الهاتف *</label>
                  <Input
                    value={addDialog.phone}
                    onChange={(e) => setAddDialog({ ...addDialog, phone: e.target.value })}
                    placeholder="09xxxxxxxx"
                    dir="ltr"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">التاريخ *</label>
                    <Input
                      type="date"
                      value={addDialog.date}
                      onChange={(e) => setAddDialog({ ...addDialog, date: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">الوقت *</label>
                    <Input
                      type="time"
                      value={addDialog.time}
                      onChange={(e) => setAddDialog({ ...addDialog, time: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-1 block">ملاحظات</label>
                  <Textarea
                    value={addDialog.notes}
                    onChange={(e) => setAddDialog({ ...addDialog, notes: e.target.value })}
                    placeholder="ملاحظات إضافية..."
                  />
                </div>
                <Button onClick={handleCreate} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                  إنشاء الموعد
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Appointments List */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
        </div>
      ) : appointments.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-16 text-center">
            <CalendarDays className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-600 mb-2">لا توجد مواعيد</h3>
            <p className="text-sm text-slate-400">لم يتم إنشاء أي مواعيد بعد</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="max-h-[500px] overflow-y-auto">
              {appointments.map((apt, i) => (
                <div
                  key={apt.id}
                  className={`flex items-center justify-between p-4 ${i > 0 ? 'border-t' : ''} hover:bg-slate-50 transition-colors`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-slate-800">{apt.patientName}</span>
                      <Badge variant="outline" className={statusColors[apt.status] || ''}>
                        {statusLabels[apt.status] || apt.status}
                      </Badge>
                      {apt.source === 'telegram' && (
                        <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-200">
                          <Bot className="w-3 h-3 ml-1" />
                          Telegram
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-500">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="w-3.5 h-3.5" /> {apt.date}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {apt.time}
                      </span>
                      <span className="flex items-center gap-1">
                        <span>📞</span> {apt.phone}
                      </span>
                    </div>
                    {apt.notes && (
                      <p className="text-xs text-slate-400 mt-1">📝 {apt.notes}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// ============================================================
// Settings Tab - Working Hours + n8n Guide
// ============================================================
function SettingsTab() {
  const [slots, setSlots] = useState<SlotConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSlot, setNewSlot] = useState({
    dayOfWeek: 0,
    startTime: '09:00',
    endTime: '17:00',
    slotDuration: 30,
  });
  const [showGuide, setShowGuide] = useState(false);

  const fetchSlots = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/appointments/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'get-slots' }),
      });
      const data = await res.json();
      setSlots(data.slots || []);
    } catch {
      toast.error('خطأ في جلب الإعدادات');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSlots();
  }, [fetchSlots]);

  const handleAddSlot = async () => {
    try {
      const res = await fetch('/api/appointments/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create-slot', ...newSlot }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('تم إضافة الدوام بنجاح ✅');
        fetchSlots();
      } else {
        toast.error('حدث خطأ');
      }
    } catch {
      toast.error('خطأ في الاتصال');
    }
  };

  const handleDeleteSlot = async (id: string) => {
    try {
      const res = await fetch('/api/appointments/manage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-slot', id }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success('تم حذف الدوام');
        fetchSlots();
      }
    } catch {
      toast.error('خطأ');
    }
  };

  return (
    <div className="space-y-6">
      {/* Working Hours */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-emerald-600" />
            ساعات العمل والدوام
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-slate-500">
            حدد ساعات العمل لكل يوم. هذه هي الأوقات التي سيظهرها البوت للمريض.
          </p>

          {/* Current Slots */}
          {slots.length > 0 && (
            <div className="space-y-2">
              {slots.map((slot) => (
                <div
                  key={slot.id}
                  className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border"
                >
                  <div className="flex items-center gap-3">
                    <Badge className="bg-emerald-600 text-white">
                      {DAY_NAMES_AR[slot.dayOfWeek]}
                    </Badge>
                    <span className="text-sm text-slate-600" dir="ltr">
                      {slot.startTime} - {slot.endTime}
                    </span>
                    <span className="text-xs text-slate-400">
                      ({slot.slotDuration} دقيقة لكل موعد)
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteSlot(slot.id)}
                    className="text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* Add New Slot */}
          <div className="p-4 border rounded-lg bg-white space-y-3">
            <h4 className="font-medium text-sm text-slate-700">إضافة دوام جديد:</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">اليوم</label>
                <select
                  value={newSlot.dayOfWeek}
                  onChange={(e) => setNewSlot({ ...newSlot, dayOfWeek: parseInt(e.target.value) })}
                  className="w-full p-2 border rounded-md text-sm bg-white"
                >
                  {DAY_NAMES_AR.map((name, i) => (
                    <option key={i} value={i}>{name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">من الساعة</label>
                <Input
                  type="time"
                  value={newSlot.startTime}
                  onChange={(e) => setNewSlot({ ...newSlot, startTime: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">إلى الساعة</label>
                <Input
                  type="time"
                  value={newSlot.endTime}
                  onChange={(e) => setNewSlot({ ...newSlot, endTime: e.target.value })}
                />
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">مدة الموعد (دقيقة)</label>
                <Input
                  type="number"
                  value={newSlot.slotDuration}
                  onChange={(e) => setNewSlot({ ...newSlot, slotDuration: parseInt(e.target.value) || 30 })}
                  min={15}
                  step={15}
                />
              </div>
            </div>
            <Button onClick={handleAddSlot} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              <Plus className="w-4 h-4 ml-1" />
              إضافة
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* API Endpoints Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ExternalLink className="w-5 h-5 text-blue-600" />
            روابط API للموقع
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-slate-500">
            هذه هي الروابط التي تحتاجها في n8n. استبدل <code className="bg-slate-100 px-1 rounded">YOUR-DOMAIN</code> بدومين موقعك الحقيقي.
          </p>
          <div className="space-y-2">
            <ApiEndpoint
              label="جلب الأوقات المتاحة"
              method="GET"
              url="/api/appointments/slots?date=2025-01-15"
              description="n8n يستدعيها ليعرف الأوقات الفارغة"
            />
            <ApiEndpoint
              label="إرسال حجز من البوت"
              method="POST"
              url="/api/webhook/telegram"
              description="n8n يرسل بيانات الحجز لما المريض يؤكد"
            />
            <ApiEndpoint
              label="عرض الحجوزات المعلقة"
              method="GET"
              url="/api/bookings/pending"
              description="الموقع يعرضها للطبيب (ما تحتاجها في n8n)"
            />
          </div>
        </CardContent>
      </Card>

      {/* n8n Setup Guide */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-purple-600" />
            شرح إعداد n8n + Telegram (AI Agent)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Button
            variant="outline"
            onClick={() => setShowGuide(!showGuide)}
            className="mb-4 w-full flex items-center justify-between"
          >
            <span>{showGuide ? 'إخفاء الشرح' : 'عرض الشرح التفصيلي خطوة بخطوة'}</span>
            {showGuide ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </Button>

          {showGuide && <N8nGuide />}
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================
// API Endpoint Display Component
// ============================================================
function ApiEndpoint({ label, method, url, description }: { label: string; method: string; url: string; description: string }) {
  const methodColors: Record<string, string> = {
    GET: 'bg-green-100 text-green-700',
    POST: 'bg-blue-100 text-blue-700',
  };

  return (
    <div className="p-3 bg-slate-50 rounded-lg border">
      <div className="flex items-center gap-2 mb-1">
        <span className={`text-xs font-bold px-2 py-0.5 rounded ${methodColors[method] || 'bg-slate-200'}`}>
          {method}
        </span>
        <code className="text-sm font-mono text-slate-700" dir="ltr">
          YOUR-DOMAIN{url}
        </code>
      </div>
      <p className="text-xs text-slate-500">{description}</p>
    </div>
  );
}

// ============================================================
// n8n Step-by-Step Guide (in Arabic)
// ============================================================
function N8nGuide() {
  return (
    <div className="space-y-6 text-sm text-slate-700" dir="rtl">
      {/* STEP 1 */}
      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h4 className="font-bold text-blue-800 mb-2">
          الخطوة 1: إنشاء بوت Telegram 🤖
        </h4>
        <ol className="space-y-2 list-decimal list-inside text-blue-700">
          <li>افتح Telegram وابحث عن <strong>@BotFather</strong></li>
          <li>أرسل <code className="bg-white px-1 rounded">/newbot</code></li>
          <li>اختر اسم للبوت (مثال: <strong>عيادة أسنان الدكتور أحمد</strong>)</li>
          <li>اختر username للبوت (يجب ينتهي بـ bot، مثال: <strong>dr_ahmed_clinic_bot</strong>)</li>
          <li>BotFather رح يعطيك <strong>API Token</strong> - احفظه لأنك رحت تحتاجه</li>
        </ol>
      </div>

      {/* STEP 2 */}
      <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
        <h4 className="font-bold text-purple-800 mb-2">
          الخطوة 2: تسجيل في n8n ☁️
        </h4>
        <ol className="space-y-2 list-decimal list-inside text-purple-700">
          <li>اذهب إلى <strong>n8n.cloud</strong> وسجل حساب مجاني</li>
          <li>بعد التسجيل، اضغط <strong>"Create New Workflow"</strong></li>
          <li>رح تفتح صفحة فارغة فيها زر <strong>"Add Node"</strong></li>
        </ol>
      </div>

      {/* STEP 3 */}
      <div className="p-4 bg-emerald-50 rounded-lg border border-emerald-200">
        <h4 className="font-bold text-emerald-800 mb-2">
          الخطوة 3: إضافة عقدة Telegram Trigger (استقبال الرسائل) 📩
        </h4>
        <ol className="space-y-2 list-decimal list-inside text-emerald-700">
          <li>اضغط <strong>"Add Node"</strong></li>
          <li>ابحث عن <strong>Telegram</strong> واختر <strong>Telegram Trigger</strong></li>
          <li>في قسم <strong>Credential to connect with</strong>:
            <ul className="list-disc list-inside mr-4 mt-1">
              <li>اختر <strong>"Create New Credential"</strong></li>
              <li>صب <strong>API Token</strong> اللي أخذته من BotFather</li>
              <li>اضغط <strong>Save</strong></li>
            </ul>
          </li>
          <li>في حقل <strong>Updates</strong> اختر:
            <ul className="list-disc list-inside mr-4 mt-1">
              <li><strong>Message</strong> (للتعامل مع الرسائل النصية)</li>
            </ul>
          </li>
          <li>الآن اذهب لـ Telegram وأرسل أي رسالة لبطك - لازم ترد عشان يتصل</li>
        </ol>
      </div>

      {/* STEP 4 */}
      <div className="p-4 bg-amber-50 rounded-lg border border-amber-200">
        <h4 className="font-bold text-amber-800 mb-2">
          الخطوة 4: إضافة عقدة AI Agent (الذكاء الاصطناعي) 🧠
        </h4>
        <ol className="space-y-2 list-decimal list-inside text-amber-700">
          <li>اضغط على النقطة الصغيرة بجانب عقدة Telegram واسحبها لليمين → رح يظهر خط</li>
          <li>اضغط على الخط واختر <strong>"Add Node"</strong></li>
          <li>ابحث عن <strong>AI Agent</strong> واختر <strong>"AI Agent"</strong></li>
          <li>في عقدة AI Agent، اضغط على <strong>"Chat Model"</strong>:
            <ul className="list-disc list-inside mr-4 mt-1">
              <li>اختر <strong>"OpenAI Chat Model"</strong></li>
              <li>اختر <strong>"Create New Credential"</strong></li>
              <li>صب <strong>OpenAI API Key</strong> (من platform.openai.com)</li>
              <li>اختر النموذج: <strong>gpt-4o-mini</strong> (أرخص وأسرع)</li>
              <li>اضغط <strong>Save</strong></li>
            </ul>
          </li>
        </ol>
      </div>

      {/* STEP 5 - MOST IMPORTANT */}
      <div className="p-4 bg-red-50 rounded-lg border border-red-200">
        <h4 className="font-bold text-red-800 mb-2">
          الخطوة 5: إضافة الأدوات (Tools) للـ AI Agent 🔧
        </h4>
        <p className="mb-3 text-red-700">هذه هي الخطوة الأهم - هنا نخلي الـ AI يقدر يجيب الأوقات ويسجل الحجز:</p>

        <div className="space-y-4">
          {/* Tool 1: Get Available Slots */}
          <div className="bg-white p-3 rounded border">
            <h5 className="font-bold text-slate-800 mb-2">أداة 1: جلب الأوقات المتاحة</h5>
            <ol className="space-y-1 list-decimal list-inside text-slate-600">
              <li>في عقدة AI Agent، تحت <strong>"Tools"</strong> اضغط <strong>"Add Tool"</strong></li>
              <li>اختر <strong>"HTTP Request Tool"</strong></li>
              <li>في حقل <strong>Name</strong> اكتب: <code className="bg-slate-100 px-1 rounded">get_available_slots</code></li>
              <li>في حقل <strong>Description</strong> اكتب:
                <br />
                <code className="bg-slate-100 px-2 py-1 rounded block mt-1 text-xs" dir="ltr">
                  استدعي هذه الأداة عندما يريد المريض معرفة الأوقات المتاحة للحجز. تحتاج تاريخ من المريض بصيغة YYYY-MM-DD
                </code>
              </li>
              <li>في حقل <strong>Method</strong> اختر: <strong>GET</strong></li>
              <li>في حقل <strong>URL</strong> اكتب (استبدل YOUR-DOMAIN بدومين موقعك):
                <br />
                <code className="bg-slate-100 px-2 py-1 rounded block mt-1 text-xs" dir="ltr">
                  {N8N_SLOT_URL}
                </code>
              </li>
            </ol>
          </div>

          {/* Tool 2: Book Appointment */}
          <div className="bg-white p-3 rounded border">
            <h5 className="font-bold text-slate-800 mb-2">أداة 2: تسجيل حجز جديد</h5>
            <ol className="space-y-1 list-decimal list-inside text-slate-600">
              <li>اضغط <strong>"Add Tool"</strong> مرة أخرى</li>
              <li>اختر <strong>"HTTP Request Tool"</strong></li>
              <li>في حقل <strong>Name</strong> اكتب: <code className="bg-slate-100 px-1 rounded">book_appointment</code></li>
              <li>في حقل <strong>Description</strong> اكتب:
                <br />
                <code className="bg-slate-100 px-2 py-1 rounded block mt-1 text-xs" dir="ltr">
                  استدعي هذه الأداة عندما يريد المريض تأكيد حجز. تحتاج: الاسم (patientName)، رقم الهاتف (phone)، التاريخ بصيغة YYYY-MM-DD (date)، والوقت بصيغة HH:MM (time)
                </code>
              </li>
              <li>في حقل <strong>Method</strong> اختر: <strong>POST</strong></li>
              <li>في حقل <strong>URL</strong> اكتب:
                <br />
                <code className="bg-slate-100 px-2 py-1 rounded block mt-1 text-xs" dir="ltr">
                  https://YOUR-DOMAIN/api/webhook/telegram
                </code>
              </li>
              <li>في حقل <strong>Request Body</strong> اختر <strong>JSON</strong> واكتب:
                <br />
                <pre className="bg-slate-100 p-2 rounded text-xs mt-1 overflow-x-auto whitespace-pre-wrap" dir="ltr">
                  {N8N_BOOK_BODY}
                </pre>
              </li>
            </ol>
          </div>
        </div>
      </div>

      {/* STEP 6 */}
      <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
        <h4 className="font-bold text-indigo-800 mb-2">
          الخطوة 6: إضافة System Prompt (تعليمات للبوت) 💬
        </h4>
        <p className="mb-2 text-indigo-700">
          في عقدة AI Agent، في حقل <strong>"System Message"</strong> أو <strong>"System Prompt"</strong>، انسخ والصق التالي:
        </p>
        <pre className="bg-white p-4 rounded-lg border text-xs leading-relaxed whitespace-pre-wrap overflow-x-auto" dir="rtl">
{`أنت مساعد افقتحاضي لعيادة أسنان. مهمتك:

1. التحية: رحّب بالمريض بشكل لطيف وقدم خدمات العيادة
2. معرفة الأوقات: عندما يسأل عن مواعيد متاحة، استخدم أداة get_available_slots وأعطه التاريخ
3. الحجز: بعد ما يختار وقت، أكد معه البيانات ثم استخدم أداة book_appointment
4. اشرح للمريض أن موعده بانتظار تأكيد الطبيب

قواعد مهمة:
- تحدث باللغة العربية دائماً
- كن مهذباً ومحترفاً
- اعرض الأوقات بشكل منظم وسهل القراءة
- قبل الحجز، تأكد من اسم المريض ورقم هاتفه والتاريخ والوقت
- لا تحجز إلا بعد تأكيد المريض النهائي
- التاريخ لازم يكون بصيغة YYYY-MM-DD
- الوقت لازم يكون بصيغة HH:MM`}
        </pre>
      </div>

      {/* STEP 7 */}
      <div className="p-4 bg-teal-50 rounded-lg border border-teal-200">
        <h4 className="font-bold text-teal-800 mb-2">
          الخطوة 7: إعادة إرسال الرد لـ Telegram 📤
        </h4>
        <ol className="space-y-2 list-decimal list-inside text-teal-700">
          <li>اضغط على عقدة AI Agent واسحب منها خط لليمين</li>
          <li>اختر <strong>"Add Node"</strong></li>
          <li>ابحث عن <strong>Telegram</strong> واختر <strong>"Telegram Send"</strong></li>
          <li>اختر نفس <strong>Credential</strong> اللي أنشأته في الخطوة 3</li>
          <li>في حقل <strong>Chat ID</strong> اكتب:
            <br />
            <code className="bg-white px-2 py-1 rounded text-xs" dir="ltr">
              {N8N_CHAT_ID}
            </code>
          </li>
          <li>في حقل <strong>Text</strong> اكتب:
            <br />
            <code className="bg-white px-2 py-1 rounded text-xs" dir="ltr">
              {N8N_OUTPUT}
            </code>
          </li>
        </ol>
      </div>

      {/* STEP 8 */}
      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
        <h4 className="font-bold text-green-800 mb-2">
          الخطوة 8: تشغيل الـ Workflow 🚀
        </h4>
        <ol className="space-y-2 list-decimal list-inside text-green-700">
          <li>اضغط على زر <strong>"Save"</strong> في أعلى اليمين</li>
          <li>اضغط على <strong>"Active"</strong> (الزر الأخضر في الأعلى) لتشغيل الـ Workflow</li>
          <li>اذهب لـ Telegram وأرسل رسالة للبوت: <strong>"أريد حجز موعد"</strong></li>
          <li>البوت رح يرد عليك ويساعدك في الحجز!</li>
        </ol>
      </div>

      {/* Flow Diagram */}
      <div className="p-4 bg-slate-50 rounded-lg border">
        <h4 className="font-bold text-slate-800 mb-3 text-center">📊 شكل الـ Workflow النهائي:</h4>
        <div className="flex items-center justify-center gap-2 flex-wrap text-center">
          <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-medium text-xs">
            Telegram<br />Trigger
          </div>
          <span className="text-slate-400">→</span>
          <div className="bg-purple-100 text-purple-800 px-4 py-2 rounded-lg font-medium text-xs">
            AI Agent<br />
            <span className="text-[10px]">+ Tools</span>
          </div>
          <span className="text-slate-400">→</span>
          <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg font-medium text-xs">
            Telegram<br />Send
          </div>
        </div>
        <div className="mt-3 text-center text-xs text-slate-500">
          فقط 3 عقد! الباقي كله الـ AI Agent يتعامل معه 💪
        </div>
      </div>

      {/* Important Notes */}
      <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
        <h4 className="font-bold text-yellow-800 mb-2">
          ⚠️ ملاحظات مهمة
        </h4>
        <ul className="space-y-1 list-disc list-inside text-yellow-700">
          <li>لا تنسَ تفعيل ساعات العمل في تبويب "الإعدادات" عالموقع</li>
          <li>استبدل <code className="bg-white px-1 rounded">YOUR-DOMAIN</code> بدومين موقعك الحقيقي في كل مكان</li>
          <li>إذا استخدمت Supabase، نفس الـ API endpoints تعمل بس بدك تعدل الـ database connection</li>
          <li>OpenAI API Key تاخذه من <strong>platform.openai.com → API Keys → Create New Key</strong></li>
          <li>لقراءة الأوقات من Supabase مباشرة في n8n، استخدم <strong>Supabase node</strong> أو <strong>HTTP Request</strong> مع Supabase REST API</li>
        </ul>
      </div>
    </div>
  );
}

// ============================================================
// Utility Functions
// ============================================================
function getRelativeTime(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);

  if (diffMins < 1) return 'الآن';
  if (diffMins < 60) return `منذ ${diffMins} دقيقة`;
  if (diffHours < 24) return `منذ ${diffHours} ساعة`;
  return `منذ ${Math.floor(diffHours / 24)} يوم`;
}
