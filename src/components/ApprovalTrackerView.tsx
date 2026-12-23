import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileEdit,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Booking, Space } from '../types';
import { formatTimeRange, getStatusLabel } from '../utils/bookingUtils';

interface ApprovalTrackerViewProps {
  bookings: Booking[];
  spaces: Space[];
  onAdvanceReview: (bookingId: string, action: 'approve_step' | 'reject', note?: string) => void;
  onEditAndResubmit: (booking: Booking) => void;
  onOpenNewBooking: () => void;
}

export const ApprovalTrackerView: React.FC<ApprovalTrackerViewProps> = ({
  bookings,
  spaces,
  onAdvanceReview,
  onEditAndResubmit,
  onOpenNewBooking,
}) => {
  const [statusFilter, setStatusFilter] = useState<'active' | 'all' | 'rejected'>('active');
  const [reviewerMode, setReviewerMode] = useState(false);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  const spaceMap = useMemo(() => new Map(spaces.map((s) => [s.id, s])), [spaces]);

  const ownApplications = useMemo(() => {
    const list = bookings.filter((b) => b.isOwnBooking && b.approvalSteps.length > 0);
    if (statusFilter === 'active') {
      return list.filter(
        (b) => b.status === 'submitted' || b.status === 'ta_reviewed' || b.status === 'approved'
      );
    }
    if (statusFilter === 'rejected') {
      return list.filter((b) => b.status === 'rejected' || b.status === 'cancelled');
    }
    return list;
  }, [bookings, statusFilter]);

  const counts = useMemo(() => {
    const own = bookings.filter((b) => b.isOwnBooking && b.approvalSteps.length > 0);
    return {
      pending: own.filter((b) => b.status === 'submitted' || b.status === 'ta_reviewed').length,
      approved: own.filter((b) => b.status === 'approved').length,
      rejected: own.filter((b) => b.status === 'rejected').length,
    };
  }, [bookings]);

  return (
    <section aria-labelledby="approvals-heading" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[#E0DBD1]">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#5C625D]">雙階簽核流程 · 工坊助教初審 → 系辦核准</p>
          <h1
            id="approvals-heading"
            className="text-2xl sm:text-3xl font-display font-semibold text-[#2D322E] tracking-tight"
          >
            查看空間審核進度
          </h1>
          <p className="text-sm text-[#5C625D]">
            即時追蹤每筆申請單的簽核關卡、助教安全檢核意見與門禁開通狀態。
          </p>
        </div>

        {/* Workspace Toolbar: Reviewer Simulation Mode Toggle */}
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setReviewerMode((prev) => !prev)}
            aria-pressed={reviewerMode}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
              reviewerMode
                ? 'bg-[#445E72] border-[#445E72] text-[#FCFBF8]'
                : 'bg-[#FCFBF8] border-[#DFDAD0] text-[#2D322E] hover:bg-[#EFECE5]'
            }`}
          >
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            {reviewerMode ? '助教 / 系辦審核模式：開啟中' : '切換助教 / 系辦審核測試'}
          </button>
        </div>
      </div>

      {/* Filter & Summary Bar */}
      <div className="bg-[#FCFBF8] border border-[#E0DBD1] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#EFECE5] rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setStatusFilter('active')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              statusFilter === 'active'
                ? 'bg-[#FCFBF8] text-[#2D322E] shadow-xs'
                : 'text-[#5C625D] hover:text-[#2D322E]'
            }`}
          >
            進行中與待用（{counts.pending + counts.approved}）
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('rejected')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              statusFilter === 'rejected'
                ? 'bg-[#FCFBF8] text-[#2D322E] shadow-xs'
                : 'text-[#5C625D] hover:text-[#2D322E]'
            }`}
          >
            退回與取消（{counts.rejected}）
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              statusFilter === 'all'
                ? 'bg-[#FCFBF8] text-[#2D322E] shadow-xs'
                : 'text-[#5C625D] hover:text-[#2D322E]'
            }`}
          >
            全部申請單
          </button>
        </div>

        <div className="text-xs text-[#5C625D] tabular-nums">
          待審核 <strong className="text-[#85613B]">{counts.pending}</strong> 件 · 已核准{' '}
          <strong className="text-[#456353]">{counts.approved}</strong> 件
        </div>
      </div>

      {reviewerMode && (
        <div className="p-4 rounded-xl bg-[#E4EBF0] border border-[#B9CAD8] text-xs text-[#374F61] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            <strong>審核測試模式已開啟：</strong>您可直接對「待助教初審」或「待系辦複審」的申請單執行核准推進或退回操作，並可即時觀察進度條更新。
          </span>
        </div>
      )}

      {/* Application List */}
      {ownApplications.length === 0 ? (
        <div className="bg-[#FCFBF8] border border-[#E0DBD1] rounded-xl p-12 text-center space-y-3">
          <p className="text-base font-medium text-[#2D322E]">目前此分類尚無申請紀錄</p>
          <p className="text-sm text-[#5C625D]">您可以點選右上方「申請租借空間」建立新的預約申請。</p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenNewBooking}
              className="px-4 py-2 text-sm font-medium text-[#FCFBF8] bg-[#546A5E] hover:bg-[#45584E] rounded-lg cursor-pointer"
            >
              立即申請空間
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {ownApplications.map((app) => {
            const space = spaceMap.get(app.spaceId);
            const canReview = app.status === 'submitted' || app.status === 'ta_reviewed';
            const isRejected = app.status === 'rejected';

            return (
              <article
                key={app.id}
                className="bg-[#FCFBF8] border border-[#E0DBD1] rounded-xl p-5 sm:p-6 space-y-5"
              >
                {/* Top Summary Row */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5C625D]">
                      <span className="font-mono-tabular font-medium text-[#2D322E]">{app.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>送出於 {app.createdAt}</span>
                      <span aria-hidden="true">·</span>
                      <span>{space?.code} {space?.name}</span>
                    </div>
                    <h2 className="text-lg font-display font-semibold text-[#2D322E]">
                      {app.courseOrProject}
                    </h2>
                    <p className="text-sm text-[#5C625D] font-mono-tabular">
                      使用時段：{app.date} {formatTimeRange(app.startHour, app.endHour)} · {app.attendees} 人 ·{' '}
                      {app.purposeCategory}
                    </p>
                  </div>

                  {/* Unboxed Status Indicator */}
                  <div className="flex items-center gap-3 shrink-0">
                    {app.status === 'approved' || app.status === 'completed' ? (
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#456353]">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        {getStatusLabel(app.status)}
                      </span>
                    ) : isRejected || app.status === 'cancelled' ? (
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#8B4D4A]">
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                        {getStatusLabel(app.status)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#85613B]">
                        <Clock className="w-4 h-4" aria-hidden="true" />
                        {getStatusLabel(app.status)}
                      </span>
                    )}
                  </div>
                </div>

                {/* 4-Stage Approval Stepper */}
                <div className="pt-4 border-t border-[#EFECE5]">
                  <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {app.approvalSteps.map((step, index) => {
                      const isDone = step.status === 'completed';
                      const isCurrent = step.status === 'current';
                      const isStepRejected = step.status === 'rejected';

                      return (
                        <li
                          key={step.stage}
                          className="relative flex flex-col justify-between p-3.5 rounded-xl bg-[#F6F4F0] border border-[#E5E0D7] space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-mono-tabular text-[#828780]">
                              0{index + 1}.
                            </span>
                            {isDone && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#456353]">
                                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                已完成
                              </span>
                            )}
                            {isCurrent && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#85613B]">
                                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                                審核中
                              </span>
                            )}
                            {isStepRejected && (
                              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#8B4D4A]">
                                <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                                未通過
                              </span>
                            )}
                            {step.status === 'upcoming' && (
                              <span className="text-xs text-[#828780]">待進行</span>
                            )}
                          </div>

                          <div>
                            <h3 className="text-sm font-semibold text-[#2D322E]">{step.label}</h3>
                            {step.reviewer && (
                              <p className="text-xs text-[#5C625D] mt-0.5">
                                {step.reviewer}
                                {step.timestamp ? ` · ${step.timestamp}` : ''}
                              </p>
                            )}
                          </div>

                          {step.note && (
                            <p
                              className={`text-xs leading-relaxed pt-1 border-t border-[#E5E0D7] ${
                                isStepRejected ? 'text-[#8B4D4A]' : 'text-[#5C625D]'
                              }`}
                            >
                              {step.note}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Resubmit action if rejected */}
                {isRejected && (
                  <div className="pt-3 border-t border-[#EFECE5] flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#8B4D4A]">
                      您可依據審核意見調整借用空間或時段後重新送審。
                    </span>
                    <button
                      type="button"
                      onClick={() => onEditAndResubmit(app)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#FCFBF8] bg-[#546A5E] hover:bg-[#45584E] rounded-lg cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      修改並重新送出
                    </button>
                  </div>
                )}

                {/* Reviewer Simulation Action Panel */}
                {reviewerMode && canReview && (
                  <div className="pt-4 border-t border-[#D3DCE3] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex-1">
                      <input
                        type="text"
                        value={reviewNotes[app.id] ?? ''}
                        onChange={(e) =>
                          setReviewNotes((prev) => ({ ...prev, [app.id]: e.target.value }))
                        }
                        placeholder={
                          app.status === 'submitted'
                            ? '輸入助教初審意見（選填，預設：認證無誤，同意進入複審）...'
                            : '輸入系辦核准或退回備註（選填）...'
                        }
                        aria-label="審核備註"
                        className="w-full px-3 py-2 text-xs bg-[#F6F4F0] border border-[#CFD8DF] rounded-lg text-[#2D322E] placeholder:text-[#828780] focus:outline-none focus:ring-2 focus:ring-[#445E72]"
                      />
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onAdvanceReview(app.id, 'reject', reviewNotes[app.id])}
                        className="px-3 py-2 text-xs font-medium text-[#8B4D4A] bg-[#F1E3E2] hover:bg-[#E8D2D0] rounded-lg transition-colors cursor-pointer"
                      >
                        退回申請
                      </button>
                      <button
                        type="button"
                        onClick={() => onAdvanceReview(app.id, 'approve_step', reviewNotes[app.id])}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#FCFBF8] bg-[#445E72] hover:bg-[#374E5F] rounded-lg transition-colors cursor-pointer"
                      >
                        <FileEdit className="w-3.5 h-3.5" aria-hidden="true" />
                        {app.status === 'submitted' ? '通過助教初審' : '系辦核准並開通門禁'}
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
