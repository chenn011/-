import { Booking, BookingStatus, Space } from '../types';
import { CURRENT_HOUR, INITIAL_BOOKINGS, TODAY_DATE } from '../data/mockData';

const STORAGE_KEY = 'id_space_bookings_v1';

export function loadBookings(): Booking[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_BOOKINGS));
      return INITIAL_BOOKINGS;
    }
    const parsed = JSON.parse(raw) as Booking[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_BOOKINGS;
  } catch {
    return INITIAL_BOOKINGS;
  }
}

export function saveBookings(bookings: Booking[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
    // Ignore storage quota issues
  }
}

export function resetDemoBookings(): Booking[] {
  saveBookings(INITIAL_BOOKINGS);
  return INITIAL_BOOKINGS;
}

export function formatHour(hour: number): string {
  const whole = Math.floor(hour);
  const mins = Math.round((hour - whole) * 60);
  return `${String(whole).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function formatTimeRange(startHour: number, endHour: number): string {
  return `${formatHour(startHour)}–${formatHour(endHour)}`;
}

export function getStatusLabel(status: BookingStatus, isMaintenance?: boolean): string {
  if (isMaintenance) return '設備保養';
  switch (status) {
    case 'submitted':
      return '待助教初審';
    case 'ta_reviewed':
      return '待系辦複審';
    case 'approved':
      return '已核准';
    case 'in_use':
      return '使用中';
    case 'completed':
      return '已完成';
    case 'rejected':
      return '未通過 / 退回';
    case 'cancelled':
      return '已取消';
  }
}

export function isBlockingStatus(status: BookingStatus): boolean {
  return (
    status === 'submitted' ||
    status === 'ta_reviewed' ||
    status === 'approved' ||
    status === 'in_use'
  );
}

export function findConflictingBooking(
  bookings: Booking[],
  spaceId: string,
  date: string,
  startHour: number,
  endHour: number,
  excludeBookingId?: string
): Booking | undefined {
  return bookings.find((b) => {
    if (b.id === excludeBookingId) return false;
    if (b.spaceId !== spaceId || b.date !== date) return false;
    if (!isBlockingStatus(b.status)) return false;
    return startHour < b.endHour && endHour > b.startHour;
  });
}

export function isSpaceCurrentlyOccupied(
  bookings: Booking[],
  spaceId: string,
  date: string = TODAY_DATE,
  hour: number = CURRENT_HOUR
): Booking | undefined {
  return bookings.find(
    (b) =>
      b.spaceId === spaceId &&
      b.date === date &&
      (b.status === 'approved' || b.status === 'in_use') &&
      hour >= b.startHour &&
      hour < b.endHour
  );
}

export function getUpcomingDates(startDateStr: string = TODAY_DATE, count = 7): { date: string; label: string; weekday: string }[] {
  const [y, m, d] = startDateStr.split('-').map(Number);
  const base = new Date(y, m - 1, d);
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
  const result: { date: string; label: string; weekday: string }[] = [];

  for (let i = 0; i < count; i++) {
    const dt = new Date(base);
    dt.setDate(base.getDate() + i);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    const iso = `${yyyy}-${mm}-${dd}`;
    result.push({
      date: iso,
      label: i === 0 ? `今天 ${mm}/${dd}` : i === 1 ? `明天 ${mm}/${dd}` : `${mm}/${dd}`,
      weekday: `週${weekdays[dt.getDay()]}`,
    });
  }
  return result;
}

export function suggestNextAvailableSlot(
  bookings: Booking[],
  spaceId: string,
  date: string,
  durationHours: number
): { startHour: number; endHour: number } | null {
  for (let h = 9; h <= 21 - durationHours; h += 1) {
    const conflict = findConflictingBooking(bookings, spaceId, date, h, h + durationHours);
    if (!conflict) {
      return { startHour: h, endHour: h + durationHours };
    }
  }
  return null;
}

export function exportBookingsToCsv(bookings: Booking[], spaces: Space[]): void {
  const spaceMap = new Map(spaces.map((s) => [s.id, s]));
  const headers = ['申請編號', '空間編號', '空間名稱', '日期', '時段', '時數', '用途分類', '課程/專題', '人數', '狀態', '歸還備註'];
  const rows = bookings.map((b) => {
    const sp = spaceMap.get(b.spaceId);
    const hours = (b.endHour - b.startHour).toFixed(1);
    return [
      b.id,
      sp?.code ?? '',
      sp?.name ?? '',
      b.date,
      formatTimeRange(b.startHour, b.endHour),
      hours,
      b.purposeCategory,
      b.courseOrProject,
      String(b.attendees),
      getStatusLabel(b.status, b.isMaintenanceBlock),
      b.returnCondition ?? b.notes ?? '',
    ]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `工設系空間預約紀錄_${TODAY_DATE}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
