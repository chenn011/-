import React from 'react';
import { CheckCircle2, Clock, ShieldAlert, UserCheck, Wrench, X } from 'lucide-react';
import { Booking, Space } from '../types';
import { CURRENT_USER, TODAY_DATE } from '../data/mockData';
import { formatHour, isBlockingStatus } from '../utils/bookingUtils';
import { SpaceMedia } from './SpaceBlueprintSvg';

interface SpaceDetailModalProps {
  space: Space | null;
  bookings: Booking[];
  onClose: () => void;
  onBookSlot: (spaceId: string, date: string, startHour?: number) => void;
}

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

export const SpaceDetailModal: React.FC<SpaceDetailModalProps> = ({
  space,
  bookings,
  onClose,
  onBookSlot,
}) => {
  if (!space) return null;

  const todayBookings = bookings.filter(
    (b) => b.spaceId === space.id && b.date === TODAY_DATE && isBlockingStatus(b.status)
  );

  const hasUserCert =
    !space.requiresCert ||
    (space.certName ? CURRENT_USER.certifiedWorkshops.includes(space.certName) : true);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D322E]/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="space-detail-title"
    >
      <div className="bg-[#FCFBF8] border border-[#DFDAD0] rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 bg-[#FCFBF8]/95 backdrop-blur-sm px-6 py-4 border-b border-[#E0DBD1] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-[#5C625D] font-mono-tabular">
              {space.code} · {space.building} {space.floor} · {space.areaSqm} m² · 開放 {space.openHours}
            </p>
            <h2 id="space-detail-title" className="text-xl font-display font-semibold text-[#2D322E] truncate">
              {space.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉空間詳情"
            className="p-2 rounded-lg border border-[#E0DBD1] text-[#5C625D] hover:text-[#2D322E] hover:bg-[#EFECE5] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Media & Overview */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
            <div className="md:col-span-5 rounded-xl overflow-hidden border border-[#E0DBD1] aspect-[4/3] md:aspect-auto">
              <SpaceMedia space={space} className="w-full h-full" />
            </div>
            <div className="md:col-span-7 flex flex-col justify-between space-y-4">
              <p className="text-sm text-[#2D322E] leading-relaxed">{space.description}</p>

              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#EFECE5] text-sm">
                <div>
                  <span className="block text-xs text-[#828780]">最大容納人數</span>
                  <span className="font-medium text-[#2D322E] tabular-nums">{space.capacity} 人</span>
                </div>
                <div>
                  <span className="block text-xs text-[#828780]">空間管理人員</span>
                  <span className="font-medium text-[#2D322E]">{space.supervisor}</span>
                </div>
                <div className="col-span-2">
                  <span className="block text-xs text-[#828780]">您的使用認證狀態</span>
                  {hasUserCert ? (
                    <span className="inline-flex items-center gap-1.5 mt-0.5 text-sm font-medium text-[#456353]">
                      <UserCheck className="w-4 h-4" aria-hidden="true" />
                      {space.requiresCert
                        ? `已取得「${space.certName}」認證，可預約操作`
                        : '免機台認證，全系師生皆可直接申請'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 mt-0.5 text-sm font-medium text-[#8B4D4A]">
                      <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                      尚未取得「{space.certName}」，需先完成講習或申請助教陪同
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Today's Hourly Availability Strip */}
          <div className="pt-5 border-t border-[#E0DBD1] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#2D322E]">
                今日使用狀況（{TODAY_DATE}）— 點擊空閒時段即可預約
              </h3>
              <div className="flex items-center gap-4 text-xs text-[#5C625D]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#E5ECE7] border border-[#9EB2A6]" />
                  可預約
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#E4EBF0] border border-[#93A8B9]" />
                  已核准／使用中
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#F2EAE0] border border-[#C6AE91]" />
                  審核中
                </span>
              </div>
            </div>

            <div className="grid grid-cols-7 sm:grid-cols-14 gap-1.5">
              {HOURS.map((hr) => {
                const match = todayBookings.find((b) => hr >= b.startHour && hr < b.endHour);
                const isPending =
                  match && (match.status === 'submitted' || match.status === 'ta_reviewed');
                const isApproved =
                  match && (match.status === 'approved' || match.status === 'in_use');

                if (match) {
                  return (
                    <div
                      key={hr}
                      title={`${formatHour(hr)} · ${match.purposeCategory}（${match.applicantName}）`}
                      className={`px-1 py-2 rounded-md border text-center text-[11px] font-mono-tabular ${
                        isPending
                          ? 'bg-[#F2EAE0] border-[#D7C3AA] text-[#85613B]'
                          : isApproved
                          ? 'bg-[#E4EBF0] border-[#B6C7D4] text-[#445E72]'
                          : 'bg-[#EAE7E1] border-[#CEC9BF] text-[#68645E]'
                      }`}
                    >
                      <div>{String(hr).padStart(2, '0')}</div>
                      <div className="text-[10px] mt-0.5 truncate">
                        {match.isMaintenanceBlock ? '保養' : isPending ? '審核' : '已佔'}
                      </div>
                    </div>
                  );
                }

                return (
                  <button
                    key={hr}
                    type="button"
                    onClick={() => onBookSlot(space.id, TODAY_DATE, hr)}
                    className="px-1 py-2 rounded-md border border-[#C9D7CE] bg-[#E5ECE7]/75 hover:bg-[#546A5E] hover:text-[#FCFBF8] hover:border-[#546A5E] text-[#3E584A] text-center text-[11px] font-mono-tabular transition-colors cursor-pointer"
                  >
                    <div>{String(hr).padStart(2, '0')}</div>
                    <div className="text-[10px] mt-0.5">可借</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Equipment Table */}
          <div className="pt-5 border-t border-[#E0DBD1] space-y-3">
            <h3 className="text-sm font-semibold text-[#2D322E] flex items-center gap-2">
              <Wrench className="w-4 h-4 text-[#546A5E]" aria-hidden="true" />
              空間設備清單
            </h3>
            <div className="border border-[#E0DBD1] rounded-xl overflow-hidden">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#EFECE5] text-xs text-[#5C625D] border-b border-[#E0DBD1]">
                    <th className="py-2.5 px-4 font-medium">設備名稱</th>
                    <th className="py-2.5 px-4 font-medium">規格與說明</th>
                    <th className="py-2.5 px-4 font-medium text-right">數量</th>
                    <th className="py-2.5 px-4 font-medium text-right">操作門檻</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFECE5]">
                  {space.equipment.map((eq) => (
                    <tr key={eq.id} className="hover:bg-[#F6F4F0]/60">
                      <td className="py-2.5 px-4 font-medium text-[#2D322E]">{eq.name}</td>
                      <td className="py-2.5 px-4 text-[#5C625D]">{eq.spec}</td>
                      <td className="py-2.5 px-4 text-right font-mono-tabular text-[#2D322E]">
                        {eq.quantity}
                      </td>
                      <td className="py-2.5 px-4 text-right text-xs">
                        {eq.requiresCert ? (
                          <span className="inline-flex items-center gap-1 text-[#85613B]">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            需講習認證
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#456353]">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            開放使用
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Safety Rules */}
          <div className="pt-5 border-t border-[#E0DBD1] space-y-2">
            <h3 className="text-sm font-semibold text-[#2D322E]">使用規範與安全注意事項</h3>
            <ul className="space-y-1.5 text-sm text-[#5C625D] list-disc pl-5">
              {space.safetyNotes.map((note, idx) => (
                <li key={idx} className="leading-relaxed">
                  {note}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="sticky bottom-0 bg-[#FCFBF8] px-6 py-4 border-t border-[#E0DBD1] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[#5C625D] hover:text-[#2D322E] bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg transition-colors cursor-pointer"
          >
            關閉
          </button>
          <button
            type="button"
            onClick={() => onBookSlot(space.id, TODAY_DATE)}
            className="px-5 py-2 text-sm font-medium text-[#FCFBF8] bg-[#546A5E] hover:bg-[#45584E] rounded-lg transition-colors cursor-pointer"
          >
            立即預約此空間
          </button>
        </div>
      </div>
    </div>
  );
};
