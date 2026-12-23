import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  KeyRound,
  LogIn,
  LogOut,
  RotateCcw,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { Booking, Space } from '../types';
import { CURRENT_USER } from '../data/mockData';
import {
  exportBookingsToCsv,
  formatTimeRange,
  getStatusLabel,
} from '../utils/bookingUtils';

interface MyBookingsViewProps {
  bookings: Booking[];
  spaces: Space[];
  onEditBooking: (booking: Booking) => void;
  onCancelBooking: (bookingId: string) => void;
  onCheckIn: (bookingId: string) => void;
  onCheckOut: (bookingId: string, returnNote: string) => void;
  onResetDemo: () => void;
  onOpenNewBooking: () => void;
}

type FilterTab = 'all' | 'upcoming' | 'pending' | 'history' | 'closed';

export const MyBookingsView: React.FC<MyBookingsViewProps> = ({
  bookings,
  spaces,
  onEditBooking,
  onCancelBooking,
  onCheckIn,
  onCheckOut,
  onResetDemo,
  onOpenNewBooking,
}) => {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [passBooking, setPassBooking] = useState<Booking | null>(null);
  const [checkoutBooking, setCheckoutBooking] = useState<Booking | null>(null);
  const [returnNote, setReturnNote] = useState('設備與工作桌面已清理歸位，機台運作正常。');
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  const spaceMap = useMemo(() => new Map(spaces.map((s) => [s.id, s])), [spaces]);

  const ownBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.isOwnBooking)
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.startHour - a.startHour)),
    [bookings]
  );

  const filteredBookings = useMemo(() => {
    switch (activeTab) {
      case 'upcoming':
        return ownBookings.filter((b) => b.status === 'approved' || b.status === 'in_use');
      case 'pending':
        return ownBookings.filter((b) => b.status === 'submitted' || b.status === 'ta_reviewed');
      case 'history':
        return ownBookings.filter((b) => b.status === 'completed');
      case 'closed':
        return ownBookings.filter((b) => b.status === 'rejected' || b.status === 'cancelled');
      default:
        return ownBookings;
    }
  }, [ownBookings, activeTab]);

  const personalStats = useMemo(() => {
    const completed = ownBookings.filter((b) => b.status === 'completed');
    const totalHours = ownBookings
      .filter((b) => b.status === 'completed' || b.status === 'approved' || b.status === 'in_use')
      .reduce((sum, b) => sum + (b.endHour - b.startHour), 0);
    const upcomingCount = ownBookings.filter(
      (b) => b.status === 'approved' || b.status === 'in_use'
    ).length;
    const pendingCount = ownBookings.filter(
      (b) => b.status === 'submitted' || b.status === 'ta_reviewed'
    ).length;
    return {
      totalHours,
      upcomingCount,
      pendingCount,
      completedCount: completed.length,
    };
  }, [ownBookings]);

  const passSpace = passBooking ? spaceMap.get(passBooking.spaceId) : undefined;
  const checkoutSpace = checkoutBooking ? spaceMap.get(checkoutBooking.spaceId) : undefined;

  return (
    <section aria-labelledby="my-bookings-heading" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#E0DBD1]">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#5C625D]">
            {CURRENT_USER.name} · 學號 {CURRENT_USER.studentId} · {CURRENT_USER.grade}
          </p>
          <h1
            id="my-bookings-heading"
            className="text-2xl sm:text-3xl font-display font-semibold text-[#2D322E] tracking-tight"
          >
            管理我的預約與使用紀錄
          </h1>
          <p className="text-sm text-[#5C625D]">
            檢視進場門禁碼、修改或取消預約時段、辦理報到歸還簽退，並匯出個人工坊使用紀錄表。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => exportBookingsToCsv(ownBookings, spaces)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#2D322E] bg-[#FCFBF8] border border-[#DFDAD0] hover:bg-[#EFECE5] rounded-lg transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            匯出使用紀錄 (CSV)
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#5C625D] bg-[#F6F4F0] border border-[#DFDAD0] hover:text-[#2D322E] rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            重置示範資料
          </button>
        </div>
      </div>

      {/* Personal Stats Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-[#FCFBF8] border border-[#E0DBD1] rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-[#E0DBD1]">
        <div className="p-5">
          <p className="text-xs text-[#5C625D]">累計工坊時數</p>
          <p className="mt-1.5 text-2xl font-display font-semibold text-[#2D322E] tabular-nums">
            {personalStats.totalHours} <span className="text-sm font-normal text-[#828780]">小時</span>
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#5C625D]">即將使用 / 使用中</p>
          <p className="mt-1.5 text-2xl font-display font-semibold text-[#456353] tabular-nums">
            {personalStats.upcomingCount} <span className="text-sm font-normal text-[#828780]">筆</span>
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#5C625D]">審核流程中</p>
          <p className="mt-1.5 text-2xl font-display font-semibold text-[#85613B] tabular-nums">
            {personalStats.pendingCount} <span className="text-sm font-normal text-[#828780]">筆</span>
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#5C625D]">已歸還結案次數</p>
          <p className="mt-1.5 text-2xl font-display font-semibold text-[#445E72] tabular-nums">
            {personalStats.completedCount} <span className="text-sm font-normal text-[#828780]">次</span>
          </p>
        </div>
      </div>

      {/* Certification Summary Strip */}
      <div className="px-4 py-3 bg-[#EFECE5] border border-[#E0DBD1] rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C625D]">
        <span>
          已取得安全講習資格：
          <strong className="text-[#2D322E] font-medium ml-1">
            {CURRENT_USER.certifiedWorkshops.join(' · ')}
          </strong>
        </span>
        <span className="text-[#828780]">帳號信箱：{CURRENT_USER.email}</span>
      </div>

      {/* Filter Segmented Control */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFECE5] rounded-lg">
          {(
            [
              { id: 'all', label: '全部紀錄' },
              { id: 'upcoming', label: '即將使用／使用中' },
              { id: 'pending', label: '審核中' },
              { id: 'history', label: '已完成使用' },
              { id: 'closed', label: '已取消／退回' },
            ] as { id: FilterTab; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#FCFBF8] text-[#2D322E] shadow-xs'
                  : 'text-[#5C625D] hover:text-[#2D322E]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-[#5C625D] tabular-nums">
          顯示 {filteredBookings.length} 筆資料
        </span>
      </div>

      {/* Bookings Data Table */}
      {filteredBookings.length === 0 ? (
        <div className="bg-[#FCFBF8] border border-[#E0DBD1] rounded-xl p-12 text-center space-y-3">
          <p className="text-base font-medium text-[#2D322E]">目前此篩選分頁沒有預約紀錄</p>
          <p className="text-sm text-[#5C625D]">可切換分頁查看其他紀錄，或立即提出新的教室租借申請。</p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenNewBooking}
              className="px-4 py-2 text-sm font-medium text-[#FCFBF8] bg-[#546A5E] hover:bg-[#45584E] rounded-lg cursor-pointer"
            >
              申請租借空間
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-[#FCFBF8] border border-[#E0DBD1] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-left border-collapse text-sm">
              <thead>
                <tr className="bg-[#EFECE5] border-b border-[#E0DBD1] text-xs text-[#5C625D]">
                  <th className="py-3 px-4 font-medium">申請編號 / 空間</th>
                  <th className="py-3 px-4 font-medium">日期與時段</th>
                  <th className="py-3 px-4 font-medium">用途與課程專題</th>
                  <th className="py-3 px-4 font-medium text-right">時數 / 人數</th>
                  <th className="py-3 px-4 font-medium">狀態</th>
                  <th className="py-3 px-4 font-medium text-right">管理操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE5]">
                {filteredBookings.map((b) => {
                  const sp = spaceMap.get(b.spaceId);
                  const hours = b.endHour - b.startHour;
                  const canEditOrCancel =
                    b.status === 'submitted' || b.status === 'ta_reviewed' || b.status === 'approved';
                  const canCheckIn = b.status === 'approved';
                  const canCheckOut = b.status === 'in_use';

                  return (
                    <tr key={b.id} className="hover:bg-[#F6F4F0]/60 align-top">
                      <td className="py-3.5 px-4">
                        <div className="text-xs font-mono-tabular text-[#828780]">{b.id}</div>
                        <div className="font-medium text-[#2D322E] mt-0.5">
                          {sp?.name ?? b.spaceId}
                        </div>
                        <div className="text-xs text-[#5C625D] font-mono-tabular">
                          {sp?.code} · {sp?.floor}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-mono-tabular">
                        <div className="text-[#2D322E] font-medium">{b.date}</div>
                        <div className="text-xs text-[#5C625D] mt-0.5">
                          {formatTimeRange(b.startHour, b.endHour)}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 max-w-[260px]">
                        <div className="text-xs text-[#5C625D]">{b.purposeCategory}</div>
                        <div className="text-[#2D322E] font-medium mt-0.5 truncate" title={b.courseOrProject}>
                          {b.courseOrProject}
                        </div>
                        {b.returnCondition && (
                          <div className="text-xs text-[#456353] mt-1">
                            歸還備註：{b.returnCondition}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right font-mono-tabular">
                        <div className="text-[#2D322E]">{hours} hr</div>
                        <div className="text-xs text-[#828780] mt-0.5">{b.attendees} 人</div>
                      </td>

                      <td className="py-3.5 px-4">
                        {b.status === 'approved' || b.status === 'completed' || b.status === 'in_use' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#456353] whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            {getStatusLabel(b.status)}
                          </span>
                        ) : b.status === 'rejected' || b.status === 'cancelled' ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B4D4A] whitespace-nowrap">
                            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            {getStatusLabel(b.status)}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#85613B] whitespace-nowrap">
                            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                            {getStatusLabel(b.status)}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                          {b.accessCode && (b.status === 'approved' || b.status === 'in_use') && (
                            <button
                              type="button"
                              onClick={() => setPassBooking(b)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#445E72] bg-[#E4EBF0] hover:bg-[#D5E0E8] rounded-md cursor-pointer whitespace-nowrap"
                            >
                              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                              進場憑證
                            </button>
                          )}

                          {canCheckIn && (
                            <button
                              type="button"
                              onClick={() => onCheckIn(b.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#FCFBF8] bg-[#546A5E] hover:bg-[#45584E] rounded-md cursor-pointer whitespace-nowrap"
                            >
                              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                              報到使用
                            </button>
                          )}

                          {canCheckOut && (
                            <button
                              type="button"
                              onClick={() => {
                                setCheckoutBooking(b);
                                setReturnNote('設備與工作桌面已清理歸位，機台運作正常。');
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#FCFBF8] bg-[#445E72] hover:bg-[#374E5F] rounded-md cursor-pointer whitespace-nowrap"
                            >
                              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                              歸還簽退
                            </button>
                          )}

                          {canEditOrCancel && (
                            <>
                              <button
                                type="button"
                                onClick={() => onEditBooking(b)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#2D322E] bg-[#F6F4F0] hover:bg-[#EFECE5] border border-[#DFDAD0] rounded-md cursor-pointer whitespace-nowrap"
                              >
                                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                修改
                              </button>
                              {confirmCancelId === b.id ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onCancelBooking(b.id);
                                    setConfirmCancelId(null);
                                  }}
                                  className="px-2.5 py-1.5 text-xs font-medium text-[#FCFBF8] bg-[#8B4D4A] hover:bg-[#743E3B] rounded-md cursor-pointer whitespace-nowrap"
                                >
                                  確認取消
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmCancelId(b.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#8B4D4A] bg-[#F1E3E2] hover:bg-[#E7D3D1] rounded-md cursor-pointer whitespace-nowrap"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  取消
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Access Pass Modal */}
      {passBooking && passSpace && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D322E]/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="access-pass-title"
        >
          <div className="bg-[#FCFBF8] border border-[#DFDAD0] rounded-2xl max-w-md w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#5C625D] font-mono-tabular">{passBooking.id}</p>
                <h2 id="access-pass-title" className="text-lg font-display font-semibold text-[#2D322E]">
                  空間門禁進場憑證
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPassBooking(null)}
                aria-label="關閉憑證"
                className="p-1.5 rounded-lg border border-[#E0DBD1] text-[#5C625D] hover:text-[#2D322E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 rounded-xl bg-[#EFECE5] border border-[#DFDAD0] text-center space-y-1.5">
              <p className="text-xs text-[#5C625D]">門禁檢核碼（請於讀卡機或向值班助教出示）</p>
              <p className="text-2xl font-mono-tabular font-semibold tracking-wider text-[#2D322E]">
                {passBooking.accessCode}
              </p>
            </div>

            <div className="space-y-2 text-sm text-[#5C625D] border-t border-[#EFECE5] pt-4">
              <div className="flex justify-between">
                <span>借用空間</span>
                <span className="font-medium text-[#2D322E]">
                  {passSpace.code} {passSpace.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span>日期與時段</span>
                <span className="font-mono-tabular font-medium text-[#2D322E]">
                  {passBooking.date} {formatTimeRange(passBooking.startHour, passBooking.endHour)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>申請人</span>
                <span className="font-medium text-[#2D322E]">
                  {passBooking.applicantName}（{passBooking.studentId}）
                </span>
              </div>
              {passBooking.selectedEquipment.length > 0 && (
                <div className="pt-2 border-t border-[#EFECE5]">
                  <span className="block text-xs text-[#828780] mb-1">核准使用設備</span>
                  <span className="text-xs text-[#2D322E]">
                    {passBooking.selectedEquipment.join('、')}
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setPassBooking(null)}
              className="w-full py-2.5 text-sm font-medium text-[#FCFBF8] bg-[#546A5E] hover:bg-[#45584E] rounded-lg cursor-pointer"
            >
              關閉憑證
            </button>
          </div>
        </div>
      )}

      {/* Check-out Return Modal */}
      {checkoutBooking && checkoutSpace && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D322E]/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-title"
        >
          <div className="bg-[#FCFBF8] border border-[#DFDAD0] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#5C625D] font-mono-tabular">{checkoutBooking.id}</p>
                <h2 id="checkout-title" className="text-lg font-display font-semibold text-[#2D322E]">
                  結束使用並辦理歸還簽退
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutBooking(null)}
                aria-label="關閉簽退視窗"
                className="p-1.5 rounded-lg border border-[#E0DBD1] text-[#5C625D] hover:text-[#2D322E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#5C625D]">
              確認「{checkoutSpace.name}」桌面清潔與器材歸位後，請填寫設備狀況回報完成結案。
            </p>

            <div>
              <label htmlFor="return-note-input" className="block text-xs font-medium text-[#5C625D] mb-1.5">
                設備歸還狀況回報
              </label>
              <textarea
                id="return-note-input"
                rows={3}
                value={returnNote}
                onChange={(e) => setReturnNote(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg text-[#2D322E] focus:outline-none focus:ring-2 focus:ring-[#546A5E]"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setCheckoutBooking(null)}
                className="px-4 py-2 text-sm font-medium text-[#5C625D] bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg cursor-pointer"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  onCheckOut(checkoutBooking.id, returnNote.trim() || '設備正常歸還');
                  setCheckoutBooking(null);
                }}
                className="px-4 py-2 text-sm font-medium text-[#FCFBF8] bg-[#445E72] hover:bg-[#374E5F] rounded-lg cursor-pointer"
              >
                確認歸還結案
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
