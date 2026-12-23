import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Info, Wrench } from 'lucide-react';
import { Booking, Space, SpaceCategory } from '../types';
import { TODAY_DATE } from '../data/mockData';
import {
  formatHour,
  formatTimeRange,
  getStatusLabel,
  getUpcomingDates,
  isBlockingStatus,
} from '../utils/bookingUtils';

interface SpaceAvailabilityViewProps {
  spaces: Space[];
  bookings: Booking[];
  onBookSlot: (spaceId: string, date: string, startHour: number) => void;
  onSelectSpace: (space: Space) => void;
}

const TIMELINE_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

const CATEGORY_FILTER: { id: 'all' | SpaceCategory; label: string }[] = [
  { id: 'all', label: '全部空間' },
  { id: 'wood_metal', label: '實體工坊' },
  { id: 'digital_fab', label: '數位製造' },
  { id: 'photo_finish', label: '攝影塗裝' },
  { id: 'critique_studio', label: '評圖討論' },
];

export const SpaceAvailabilityView: React.FC<SpaceAvailabilityViewProps> = ({
  spaces,
  bookings,
  onBookSlot,
  onSelectSpace,
}) => {
  const [selectedDate, setSelectedDate] = useState<string>(TODAY_DATE);
  const [category, setCategory] = useState<'all' | SpaceCategory>('all');
  const [inspectedBooking, setInspectedBooking] = useState<Booking | null>(null);

  const upcomingDays = useMemo(() => getUpcomingDates(TODAY_DATE, 7), []);

  const visibleSpaces = useMemo(() => {
    if (category === 'all') return spaces;
    return spaces.filter((s) => s.category === category);
  }, [spaces, category]);

  const dayBookings = useMemo(
    () => bookings.filter((b) => b.date === selectedDate && isBlockingStatus(b.status)),
    [bookings, selectedDate]
  );

  const dayStats = useMemo(() => {
    const totalSlots = visibleSpaces.length * TIMELINE_HOURS.length;
    let occupiedSlots = 0;
    visibleSpaces.forEach((sp) => {
      TIMELINE_HOURS.forEach((hr) => {
        const hit = dayBookings.some(
          (b) => b.spaceId === sp.id && hr >= b.startHour && hr < b.endHour
        );
        if (hit) occupiedSlots++;
      });
    });
    const utilization = totalSlots > 0 ? Math.round((occupiedSlots / totalSlots) * 100) : 0;
    return {
      totalBookings: dayBookings.filter((b) => visibleSpaces.some((s) => s.id === b.spaceId)).length,
      occupiedSlots,
      freeSlots: totalSlots - occupiedSlots,
      utilization,
    };
  }, [visibleSpaces, dayBookings]);

  const inspectedSpace = useMemo(
    () => spaces.find((s) => s.id === inspectedBooking?.spaceId),
    [spaces, inspectedBooking]
  );

  return (
    <section aria-labelledby="availability-heading" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[#E0DBD1]">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#5C625D]">即時空間調度與空檔查詢</p>
          <h1
            id="availability-heading"
            className="text-2xl sm:text-3xl font-display font-semibold text-[#2D322E] tracking-tight"
          >
            查詢空間使用狀況
          </h1>
          <p className="text-sm text-[#5C625D]">
            選擇日期檢視各工坊與教室的 08:00–22:00 占用時間軸；點擊綠色空閒格可直接帶入時段並提交申請。
          </p>
        </div>

        {/* Date Input */}
        <div className="flex items-center gap-2.5 shrink-0">
          <label htmlFor="availability-date-input" className="text-xs text-[#5C625D] flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            指定日期
          </label>
          <input
            id="availability-date-input"
            type="date"
            value={selectedDate}
            onChange={(e) => {
              if (e.target.value) {
                setSelectedDate(e.target.value);
                setInspectedBooking(null);
              }
            }}
            className="px-3 py-2 text-sm font-mono-tabular bg-[#FCFBF8] border border-[#DFDAD0] rounded-lg text-[#2D322E] focus:outline-none focus:ring-2 focus:ring-[#546A5E]"
          />
        </div>
      </div>

      {/* Date Strip & Category Filter */}
      <div className="bg-[#FCFBF8] border border-[#E0DBD1] rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Quick 7-day strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
            {upcomingDays.map((d) => {
              const active = selectedDate === d.date;
              return (
                <button
                  key={d.date}
                  type="button"
                  onClick={() => {
                    setSelectedDate(d.date);
                    setInspectedBooking(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-left transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#546A5E] border-[#546A5E] text-[#FCFBF8]'
                      : 'bg-[#F6F4F0] border-[#DFDAD0] text-[#2D322E] hover:bg-[#EFECE5]'
                  }`}
                >
                  <div className="text-xs font-medium tabular-nums">{d.label}</div>
                  <div
                    className={`text-[11px] ${
                      active ? 'text-[#E5ECE7]' : 'text-[#828780]'
                    }`}
                  >
                    {d.weekday}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Category segmented control */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFECE5] rounded-lg shrink-0">
            {CATEGORY_FILTER.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat.id
                    ? 'bg-[#FCFBF8] text-[#2D322E] shadow-xs'
                    : 'text-[#5C625D] hover:text-[#2D322E]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Summary & Legend */}
        <div className="pt-3 border-t border-[#EFECE5] flex flex-wrap items-center justify-between gap-4 text-xs text-[#5C625D]">
          <div className="flex flex-wrap items-center gap-4 tabular-nums">
            <span>
              當日使用率：<strong className="text-[#2D322E]">{dayStats.utilization}%</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              已登記時段：<strong className="text-[#2D322E]">{dayStats.totalBookings} 筆</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              尚餘可借小時：<strong className="text-[#456353]">{dayStats.freeSlots} 小時</strong>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#E5ECE7] border border-[#9EB2A6]" />
              可預約空檔
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#E4EBF0] border border-[#8BA3B7]" />
              已核准／使用中
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#F2EAE0] border border-[#C9AF91]" />
              審核中保留
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#EAE7E1] border border-[#BFB9AE]" />
              設備保養維護
            </span>
          </div>
        </div>
      </div>

      {/* Occupancy Matrix Table */}
      <div className="bg-[#FCFBF8] border border-[#E0DBD1] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-left">
            <thead>
              <tr className="bg-[#EFECE5] border-b border-[#E0DBD1] text-xs text-[#5C625D]">
                <th className="py-3 px-4 font-medium w-[230px] sticky left-0 bg-[#EFECE5] z-10 border-r border-[#E0DBD1]">
                  空間名稱 / 編號
                </th>
                {TIMELINE_HOURS.map((hr) => (
                  <th
                    key={hr}
                    className="py-3 px-1 text-center font-mono-tabular font-medium min-w-[50px]"
                  >
                    {String(hr).padStart(2, '0')}:00
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFECE5]">
              {visibleSpaces.map((space) => {
                const spaceDayBookings = dayBookings.filter((b) => b.spaceId === space.id);
                return (
                  <tr key={space.id} className="hover:bg-[#F6F4F0]/50">
                    <td className="py-3 px-4 sticky left-0 bg-[#FCFBF8] z-10 border-r border-[#E0DBD1]">
                      <button
                        type="button"
                        onClick={() => onSelectSpace(space)}
                        className="text-left group cursor-pointer"
                      >
                        <div className="text-xs font-mono-tabular text-[#828780]">
                          {space.code} · {space.floor} · {space.capacity} 人
                        </div>
                        <div className="text-sm font-medium text-[#2D322E] group-hover:text-[#546A5E] transition-colors">
                          {space.name}
                        </div>
                      </button>
                    </td>

                    {TIMELINE_HOURS.map((hr) => {
                      const booking = spaceDayBookings.find(
                        (b) => hr >= b.startHour && hr < b.endHour
                      );

                      if (!booking) {
                        return (
                          <td key={hr} className="p-1">
                            <button
                              type="button"
                              onClick={() => onBookSlot(space.id, selectedDate, hr)}
                              title={`預約 ${space.name}（${selectedDate} ${formatHour(hr)}）`}
                              className="w-full h-10 rounded-md bg-[#E5ECE7]/55 hover:bg-[#546A5E] border border-[#D4E0D8] hover:border-[#546A5E] text-[#456353] hover:text-[#FCFBF8] text-[11px] font-medium transition-colors cursor-pointer flex items-center justify-center"
                            >
                              可借
                            </button>
                          </td>
                        );
                      }

                      const isMaintenance = Boolean(booking.isMaintenanceBlock);
                      const isPending =
                        booking.status === 'submitted' || booking.status === 'ta_reviewed';
                      const isSelected = inspectedBooking?.id === booking.id;

                      let cellStyle =
                        'bg-[#E4EBF0] border-[#B6C7D4] text-[#445E72] hover:border-[#445E72]';
                      let shortText = booking.isOwnBooking ? '我的' : '已佔';

                      if (isMaintenance) {
                        cellStyle =
                          'bg-[#EAE7E1] border-[#CBC5BA] text-[#68645E] hover:border-[#68645E]';
                        shortText = '保養';
                      } else if (isPending) {
                        cellStyle =
                          'bg-[#F2EAE0] border-[#D9C4AA] text-[#85613B] hover:border-[#85613B]';
                        shortText = '審核';
                      } else if (booking.isOwnBooking) {
                        cellStyle =
                          'bg-[#D8E5DF] border-[#7FA190] text-[#355444] hover:border-[#355444]';
                        shortText = '我的';
                      }

                      return (
                        <td key={hr} className="p-1">
                          <button
                            type="button"
                            onClick={() => setInspectedBooking(booking)}
                            title={`${booking.courseOrProject}（${formatTimeRange(
                              booking.startHour,
                              booking.endHour
                            )}）`}
                            className={`w-full h-10 rounded-md border text-[11px] font-medium transition-all cursor-pointer flex items-center justify-center ${cellStyle} ${
                              isSelected ? 'ring-2 ring-[#2D322E]' : ''
                            }`}
                          >
                            {shortText}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Selected Occupied Slot Inspector */}
      {inspectedBooking && inspectedSpace && (
        <div className="bg-[#FCFBF8] border border-[#D8D2C7] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C625D]">
              <span className="font-mono-tabular">{inspectedBooking.id}</span>
              <span aria-hidden="true">·</span>
              <span>{inspectedSpace.name}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                {inspectedBooking.date} {formatTimeRange(inspectedBooking.startHour, inspectedBooking.endHour)}
              </span>
            </div>
            <h3 className="text-base font-semibold text-[#2D322E]">
              {inspectedBooking.courseOrProject}
            </h3>
            <p className="text-sm text-[#5C625D]">
              登記人：{inspectedBooking.applicantName} · 人數：{inspectedBooking.attendees} 人 · 用途：
              {inspectedBooking.purposeCategory}
            </p>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#2D322E]">
              {inspectedBooking.isMaintenanceBlock ? (
                <Wrench className="w-4 h-4 text-[#68645E]" aria-hidden="true" />
              ) : inspectedBooking.status === 'submitted' ||
                inspectedBooking.status === 'ta_reviewed' ? (
                <Clock className="w-4 h-4 text-[#85613B]" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#456353]" aria-hidden="true" />
              )}
              {getStatusLabel(inspectedBooking.status, inspectedBooking.isMaintenanceBlock)}
            </span>

            <button
              type="button"
              onClick={() => setInspectedBooking(null)}
              className="px-3 py-1.5 text-xs font-medium text-[#5C625D] hover:text-[#2D322E] bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg cursor-pointer"
            >
              收合詳情
            </button>
          </div>
        </div>
      )}

      {!inspectedBooking && (
        <div className="flex items-center gap-2 text-xs text-[#5C625D]">
          <Info className="w-4 h-4 text-[#546A5E] shrink-0" aria-hidden="true" />
          <span>提示：點擊任一「已佔」或「審核」色塊可檢視該時段課程／專題用途；點擊「可借」格可直接申請租借。</span>
        </div>
      )}
    </section>
  );
};
