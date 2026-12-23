/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { ActiveView, Booking, Space } from './types';
import { SPACES, TODAY_DATE } from './data/mockData';
import { loadBookings, resetDemoBookings, saveBookings } from './utils/bookingUtils';
import { TopNav } from './components/TopNav';
import { SpaceBrowser } from './components/SpaceBrowser';
import { SpaceDetailModal } from './components/SpaceDetailModal';
import { SpaceAvailabilityView } from './components/SpaceAvailabilityView';
import { BookingDraftInput, BookingModal } from './components/BookingModal';
import { ApprovalTrackerView } from './components/ApprovalTrackerView';
import { MyBookingsView } from './components/MyBookingsView';

interface ToastMessage {
  text: string;
  actionLabel?: string;
  onAction?: () => void;
}

function getNowTimestamp(): string {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${min}`;
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('spaces');
  const [bookings, setBookings] = useState<Booking[]>(() => loadBookings());
  const [inspectedSpace, setInspectedSpace] = useState<Space | null>(null);

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingPreset, setBookingPreset] = useState<{
    spaceId?: string;
    date?: string;
    startHour?: number;
  }>({});
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    saveBookings(bookings);
  }, [bookings]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 6000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const openNewBookingModal = (spaceId?: string, date?: string, startHour?: number) => {
    setEditingBooking(null);
    setBookingPreset({
      spaceId: spaceId ?? SPACES[0].id,
      date: date ?? TODAY_DATE,
      startHour: startHour ?? 14,
    });
    setInspectedSpace(null);
    setBookingModalOpen(true);
  };

  const openEditBookingModal = (booking: Booking) => {
    setEditingBooking(booking);
    setBookingModalOpen(true);
  };

  const handleBookingSubmit = (draft: BookingDraftInput, editingId?: string) => {
    const space = SPACES.find((s) => s.id === draft.spaceId);
    const stamp = getNowTimestamp();
    const fullStamp = `${TODAY_DATE} ${stamp.split(' ')[1]}`;

    if (editingId) {
      setBookings((prev) =>
        prev.map((b) => {
          if (b.id !== editingId) return b;
          return {
            ...b,
            ...draft,
            status: 'submitted',
            updatedAt: fullStamp,
            approvalSteps: [
              {
                stage: 'submit',
                label: '送出申請',
                status: 'completed',
                timestamp: stamp,
                reviewer: draft.applicantName,
                note: '已更新借用條件並重新提交審核',
              },
              {
                stage: 'ta_review',
                label: '工坊助教初審',
                status: 'current',
                note: `待 ${space?.supervisor ?? '工坊助教'} 確認設備與安全資格`,
              },
              {
                stage: 'office_approval',
                label: '系辦複審核准',
                status: 'upcoming',
              },
              {
                stage: 'access_ready',
                label: '門禁開通完成',
                status: 'upcoming',
              },
            ],
          };
        })
      );
      setBookingModalOpen(false);
      setEditingBooking(null);
      setToast({
        text: `申請單 ${editingId} 已更新並重新送審。`,
        actionLabel: '查看審核進度',
        onAction: () => setActiveView('approvals'),
      });
      return;
    }

    const randomSuffix = String(Math.floor(1210 + Math.random() * 8700));
    const newId = `APP-2026-${randomSuffix}`;

    const newBooking: Booking = {
      id: newId,
      ...draft,
      isOwnBooking: true,
      status: 'submitted',
      createdAt: fullStamp,
      updatedAt: fullStamp,
      approvalSteps: [
        {
          stage: 'submit',
          label: '送出申請',
          status: 'completed',
          timestamp: stamp,
          reviewer: draft.applicantName,
          note: '已完成線上時段登記與安全規範切結',
        },
        {
          stage: 'ta_review',
          label: '工坊助教初審',
          status: 'current',
          note: `待 ${space?.supervisor ?? '工坊助教'} 確認設備與資格`,
        },
        {
          stage: 'office_approval',
          label: '系辦複審核准',
          status: 'upcoming',
        },
        {
          stage: 'access_ready',
          label: '門禁開通完成',
          status: 'upcoming',
        },
      ],
    };

    setBookings((prev) => [newBooking, ...prev]);
    setBookingModalOpen(false);
    setToast({
      text: `已成功提交「${space?.name ?? ''}」租借申請（${newId}）。`,
      actionLabel: '前往查看審核進度',
      onAction: () => setActiveView('approvals'),
    });
  };

  const handleAdvanceReview = (
    bookingId: string,
    action: 'approve_step' | 'reject',
    note?: string
  ) => {
    const stamp = getNowTimestamp();
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id !== bookingId) return b;
        const sp = SPACES.find((s) => s.id === b.spaceId);

        if (action === 'reject') {
          const rejectNote = note?.trim() || '時段或安全資格尚需調整，請依說明修改後重新送審。';
          const updatedSteps = b.approvalSteps.map((st) => {
            if (st.status === 'current') {
              return {
                ...st,
                status: 'rejected' as const,
                timestamp: stamp,
                reviewer: b.status === 'submitted' ? sp?.supervisor ?? '工坊助教' : '工設系辦公室',
                note: rejectNote,
              };
            }
            return st;
          });
          return {
            ...b,
            status: 'rejected',
            updatedAt: `${TODAY_DATE} ${stamp.split(' ')[1]}`,
            approvalSteps: updatedSteps,
          };
        }

        if (b.status === 'submitted') {
          const taNote = note?.trim() || '認證資格與使用設備確認無誤，同意進入系辦複審。';
          const updatedSteps = b.approvalSteps.map((st) => {
            if (st.stage === 'ta_review') {
              return {
                ...st,
                status: 'completed' as const,
                timestamp: stamp,
                reviewer: sp?.supervisor ?? '工坊助教',
                note: taNote,
              };
            }
            if (st.stage === 'office_approval') {
              return {
                ...st,
                status: 'current' as const,
                note: '待系辦行政人員最終複審中',
              };
            }
            return st;
          });
          return {
            ...b,
            status: 'ta_reviewed',
            updatedAt: `${TODAY_DATE} ${stamp.split(' ')[1]}`,
            approvalSteps: updatedSteps,
          };
        }

        if (b.status === 'ta_reviewed') {
          const officeNote = note?.trim() || '系辦核准借用，已自動開通當日門禁權限。';
          const generatedCode = `${(sp?.code ?? 'ID').replace('-', '')}-${String(
            Math.floor(1000 + Math.random() * 8999)
          )}`;
          const updatedSteps = b.approvalSteps.map((st) => {
            if (st.stage === 'office_approval') {
              return {
                ...st,
                status: 'completed' as const,
                timestamp: stamp,
                reviewer: '工設系辦公室',
                note: officeNote,
              };
            }
            if (st.stage === 'access_ready') {
              return {
                ...st,
                status: 'completed' as const,
                timestamp: stamp,
                reviewer: '系統自動派發',
                note: `進場檢核碼：${generatedCode}（開始前 15 分鐘開放刷卡）`,
              };
            }
            return st;
          });
          return {
            ...b,
            status: 'approved',
            accessCode: generatedCode,
            updatedAt: `${TODAY_DATE} ${stamp.split(' ')[1]}`,
            approvalSteps: updatedSteps,
          };
        }

        return b;
      })
    );

    setToast({
      text: action === 'reject' ? `已退回申請單 ${bookingId}。` : `申請單 ${bookingId} 已更新審核狀態。`,
    });
  };

  const handleCancelBooking = (bookingId: string) => {
    const stamp = getNowTimestamp();
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'cancelled',
              updatedAt: `${TODAY_DATE} ${stamp.split(' ')[1]}`,
            }
          : b
      )
    );
    setToast({ text: `預約 ${bookingId} 已取消，該時段已重新釋出。` });
  };

  const handleCheckIn = (bookingId: string) => {
    const stamp = getNowTimestamp();
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'in_use',
              updatedAt: `${TODAY_DATE} ${stamp.split(' ')[1]}`,
            }
          : b
      )
    );
    setToast({ text: `已完成報到（${bookingId}），使用中請注意工坊安全規範。` });
  };

  const handleCheckOut = (bookingId: string, returnNote: string) => {
    const stamp = getNowTimestamp();
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'completed',
              returnCondition: returnNote,
              updatedAt: `${TODAY_DATE} ${stamp.split(' ')[1]}`,
            }
          : b
      )
    );
    setToast({ text: `預約 ${bookingId} 已完成歸還簽退並計入歷史使用紀錄。` });
  };

  const handleResetDemo = () => {
    const fresh = resetDemoBookings();
    setBookings(fresh);
    setToast({ text: '已重置為初始示範空間與預約資料。' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4F0] text-[#2D322E]">
      <TopNav
        activeView={activeView}
        onNavigate={(view) => setActiveView(view)}
        onOpenBookingModal={() => openNewBookingModal()}
      />

      {/* Toast Notification Banner */}
      {toast && (
        <div className="max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div
            role="status"
            className="bg-[#E5ECE7] border border-[#B9CBBF] text-[#2D322E] px-4 py-3 rounded-xl flex items-center justify-between gap-4 text-sm"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#456353] shrink-0" aria-hidden="true" />
              <span>{toast.text}</span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {toast.actionLabel && toast.onAction && (
                <button
                  type="button"
                  onClick={() => {
                    toast.onAction?.();
                    setToast(null);
                  }}
                  className="text-xs font-semibold text-[#3C5849] hover:underline cursor-pointer whitespace-nowrap"
                >
                  {toast.actionLabel}
                </button>
              )}
              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="關閉提示訊息"
                className="p-1 text-[#5C625D] hover:text-[#2D322E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Viewport */}
      <main className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeView === 'spaces' && (
          <SpaceBrowser
            spaces={SPACES}
            bookings={bookings}
            onSelectSpace={(sp) => setInspectedSpace(sp)}
            onQuickBook={(spaceId) => openNewBookingModal(spaceId)}
            onGoToAvailability={() => setActiveView('availability')}
          />
        )}

        {activeView === 'availability' && (
          <SpaceAvailabilityView
            spaces={SPACES}
            bookings={bookings}
            onBookSlot={(spaceId, date, startHour) =>
              openNewBookingModal(spaceId, date, startHour)
            }
            onSelectSpace={(sp) => setInspectedSpace(sp)}
          />
        )}

        {activeView === 'approvals' && (
          <ApprovalTrackerView
            bookings={bookings}
            spaces={SPACES}
            onAdvanceReview={handleAdvanceReview}
            onEditAndResubmit={(booking) => openEditBookingModal(booking)}
            onOpenNewBooking={() => openNewBookingModal()}
          />
        )}

        {activeView === 'my_bookings' && (
          <MyBookingsView
            bookings={bookings}
            spaces={SPACES}
            onEditBooking={(booking) => openEditBookingModal(booking)}
            onCancelBooking={handleCancelBooking}
            onCheckIn={handleCheckIn}
            onCheckOut={handleCheckOut}
            onResetDemo={handleResetDemo}
            onOpenNewBooking={() => openNewBookingModal()}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E0DBD1] bg-[#EFECE5]/60">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#5C625D]">
          <span>工業設計學系空間與工坊預約管理平台 · 設計館 1F 系辦公室</span>
          <span className="font-mono-tabular">
            開放時段 08:00 – 22:00 · 緊急設備聯繫分機 #2410
          </span>
        </div>
      </footer>

      {/* Modals */}
      <SpaceDetailModal
        space={inspectedSpace}
        bookings={bookings}
        onClose={() => setInspectedSpace(null)}
        onBookSlot={(spaceId, date, startHour) =>
          openNewBookingModal(spaceId, date, startHour)
        }
      />

      <BookingModal
        isOpen={bookingModalOpen}
        spaces={SPACES}
        bookings={bookings}
        initialSpaceId={bookingPreset.spaceId}
        initialDate={bookingPreset.date}
        initialStartHour={bookingPreset.startHour}
        editingBooking={editingBooking}
        onClose={() => {
          setBookingModalOpen(false);
          setEditingBooking(null);
        }}
        onSubmit={handleBookingSubmit}
      />
    </div>
  );
}
