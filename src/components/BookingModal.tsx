import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { Booking, Space } from '../types';
import { CURRENT_USER, TODAY_DATE } from '../data/mockData';
import {
  findConflictingBooking,
  formatHour,
  formatTimeRange,
  suggestNextAvailableSlot,
} from '../utils/bookingUtils';

export interface BookingDraftInput {
  spaceId: string;
  date: string;
  startHour: number;
  endHour: number;
  attendees: number;
  purposeCategory: string;
  courseOrProject: string;
  advisor: string;
  applicantName: string;
  studentId: string;
  applicantEmail: string;
  selectedEquipment: string[];
  notes: string;
}

interface BookingModalProps {
  isOpen: boolean;
  spaces: Space[];
  bookings: Booking[];
  initialSpaceId?: string;
  initialDate?: string;
  initialStartHour?: number;
  editingBooking?: Booking | null;
  onClose: () => void;
  onSubmit: (draft: BookingDraftInput, editingId?: string) => void;
}

const PURPOSE_OPTIONS = [
  '課程專題實作',
  '畢業設計製作',
  '模型打樣與加工',
  '作品集棚拍',
  '小組評圖與討論',
];

const START_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
const END_HOURS = [9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  spaces,
  bookings,
  initialSpaceId,
  initialDate,
  initialStartHour,
  editingBooking,
  onClose,
  onSubmit,
}) => {
  const [spaceId, setSpaceId] = useState(spaces[0]?.id ?? '');
  const [date, setDate] = useState(TODAY_DATE);
  const [startHour, setStartHour] = useState(14);
  const [endHour, setEndHour] = useState(17);
  const [attendees, setAttendees] = useState(2);
  const [purposeCategory, setPurposeCategory] = useState(PURPOSE_OPTIONS[0]);
  const [courseOrProject, setCourseOrProject] = useState('');
  const [advisor, setAdvisor] = useState('吳宗憲 教授');
  const [applicantName, setApplicantName] = useState(CURRENT_USER.name);
  const [studentId, setStudentId] = useState(CURRENT_USER.studentId);
  const [applicantEmail, setApplicantEmail] = useState(CURRENT_USER.email);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [safetyAgreed, setSafetyAgreed] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setValidationError(null);

    if (editingBooking) {
      setSpaceId(editingBooking.spaceId);
      setDate(editingBooking.date);
      setStartHour(editingBooking.startHour);
      setEndHour(editingBooking.endHour);
      setAttendees(editingBooking.attendees);
      setPurposeCategory(editingBooking.purposeCategory);
      setCourseOrProject(editingBooking.courseOrProject);
      setAdvisor(editingBooking.advisor);
      setApplicantName(editingBooking.applicantName);
      setStudentId(editingBooking.studentId);
      setApplicantEmail(editingBooking.applicantEmail);
      setSelectedEquipment(editingBooking.selectedEquipment);
      setNotes(editingBooking.notes);
      setSafetyAgreed(true);
      return;
    }

    const defaultSpaceId = initialSpaceId || spaces[0]?.id || '';
    const start = initialStartHour ?? 14;
    setSpaceId(defaultSpaceId);
    setDate(initialDate || TODAY_DATE);
    setStartHour(start);
    setEndHour(Math.min(22, start + 2));
    setAttendees(2);
    setPurposeCategory(PURPOSE_OPTIONS[0]);
    setCourseOrProject('');
    setAdvisor('吳宗憲 教授');
    setApplicantName(CURRENT_USER.name);
    setStudentId(CURRENT_USER.studentId);
    setApplicantEmail(CURRENT_USER.email);
    const defaultSpace = spaces.find((s) => s.id === defaultSpaceId);
    setSelectedEquipment(defaultSpace?.equipment[0] ? [defaultSpace.equipment[0].name] : []);
    setNotes('');
    setSafetyAgreed(false);
  }, [isOpen, initialSpaceId, initialDate, initialStartHour, editingBooking, spaces]);

  const activeSpace = useMemo(
    () => spaces.find((s) => s.id === spaceId) ?? spaces[0],
    [spaces, spaceId]
  );

  const conflict = useMemo(() => {
    if (!activeSpace || endHour <= startHour) return undefined;
    return findConflictingBooking(
      bookings,
      activeSpace.id,
      date,
      startHour,
      endHour,
      editingBooking?.id
    );
  }, [bookings, activeSpace, date, startHour, endHour, editingBooking]);

  const suggestedSlot = useMemo(() => {
    if (!conflict || !activeSpace) return null;
    const duration = Math.max(1, endHour - startHour);
    return suggestNextAvailableSlot(bookings, activeSpace.id, date, duration);
  }, [conflict, activeSpace, bookings, date, startHour, endHour]);

  if (!isOpen || !activeSpace) return null;

  const hasCert =
    !activeSpace.requiresCert ||
    (activeSpace.certName
      ? CURRENT_USER.certifiedWorkshops.includes(activeSpace.certName)
      : true);

  const handleSpaceChange = (newSpaceId: string) => {
    setSpaceId(newSpaceId);
    const nextSp = spaces.find((s) => s.id === newSpaceId);
    setSelectedEquipment(nextSp?.equipment[0] ? [nextSp.equipment[0].name] : []);
  };

  const toggleEquipment = (name: string) => {
    setSelectedEquipment((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (endHour <= startHour) {
      setValidationError('結束時間必須晚於開始時間。');
      return;
    }
    if (conflict) {
      setValidationError(
        `所選時段與「${conflict.courseOrProject}」（${formatTimeRange(
          conflict.startHour,
          conflict.endHour
        )}）重疊，請改選其他空檔。`
      );
      return;
    }
    if (attendees < 1 || attendees > activeSpace.capacity) {
      setValidationError(`使用人數須介於 1 至 ${activeSpace.capacity} 人之間。`);
      return;
    }
    if (!courseOrProject.trim()) {
      setValidationError('請填寫課程名稱或專題製作內容。');
      return;
    }
    if (!safetyAgreed) {
      setValidationError('請閱讀並勾選同意空間使用規範與安全切結事項。');
      return;
    }

    onSubmit(
      {
        spaceId: activeSpace.id,
        date,
        startHour,
        endHour,
        attendees,
        purposeCategory,
        courseOrProject: courseOrProject.trim(),
        advisor: advisor.trim(),
        applicantName: applicantName.trim(),
        studentId: studentId.trim(),
        applicantEmail: applicantEmail.trim(),
        selectedEquipment,
        notes: notes.trim(),
      },
      editingBooking?.id
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D322E]/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="bg-[#FCFBF8] border border-[#DFDAD0] rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto shadow-xl">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-[#FCFBF8]/95 backdrop-blur-sm px-6 py-4 border-b border-[#E0DBD1] flex items-center justify-between">
          <div>
            <p className="text-xs text-[#5C625D]">
              {editingBooking ? `修改申請單 · ${editingBooking.id}` : '工業設計學系 · 空間借用線上申請'}
            </p>
            <h2 id="booking-modal-title" className="text-xl font-display font-semibold text-[#2D322E]">
              {editingBooking ? '調整預約時段與內容' : '提交空間租借申請'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉申請表單"
            className="p-2 rounded-lg border border-[#E0DBD1] text-[#5C625D] hover:text-[#2D322E] hover:bg-[#EFECE5] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="p-6 space-y-5">
          {/* Space & Time Selection */}
          <div className="space-y-4">
            <div>
              <label htmlFor="booking-space" className="block text-xs font-medium text-[#5C625D] mb-1.5">
                租借教室 / 工坊空間
              </label>
              <select
                id="booking-space"
                value={spaceId}
                onChange={(e) => handleSpaceChange(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg text-[#2D322E] focus:outline-none focus:ring-2 focus:ring-[#546A5E]"
              >
                {spaces.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.code} {sp.name}（{sp.floor} · 容納 {sp.capacity} 人{sp.requiresCert ? ' · 需認證' : ''}）
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="booking-date" className="block text-xs font-medium text-[#5C625D] mb-1.5">
                  借用日期
                </label>
                <input
                  id="booking-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg text-[#2D322E] focus:outline-none focus:ring-2 focus:ring-[#546A5E]"
                />
              </div>

              <div>
                <label htmlFor="booking-start" className="block text-xs font-medium text-[#5C625D] mb-1.5">
                  開始時間
                </label>
                <select
                  id="booking-start"
                  value={startHour}
                  onChange={(e) => {
                    const nextStart = Number(e.target.value);
                    setStartHour(nextStart);
                    if (endHour <= nextStart) setEndHour(Math.min(22, nextStart + 1));
                  }}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg text-[#2D322E] focus:outline-none focus:ring-2 focus:ring-[#546A5E]"
                >
                  {START_HOURS.map((hr) => (
                    <option key={hr} value={hr}>
                      {formatHour(hr)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="booking-end" className="block text-xs font-medium text-[#5C625D] mb-1.5">
                  結束時間（共 {Math.max(0, endHour - startHour)} 小時）
                </label>
                <select
                  id="booking-end"
                  value={endHour}
                  onChange={(e) => setEndHour(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg text-[#2D322E] focus:outline-none focus:ring-2 focus:ring-[#546A5E]"
                >
                  {END_HOURS.filter((hr) => hr > startHour).map((hr) => (
                    <option key={hr} value={hr}>
                      {formatHour(hr)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Real-time Conflict / Availability Feedback */}
            {conflict ? (
              <div className="p-3.5 rounded-xl bg-[#F1E3E2] border border-[#DFC0BE] text-xs text-[#7D423F] space-y-2">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">
                      時段衝突：此時段已有「{conflict.courseOrProject}」（
                      {formatTimeRange(conflict.startHour, conflict.endHour)}）登記。
                    </p>
                    {suggestedSlot ? (
                      <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span>
                          建議可用空檔：{formatTimeRange(suggestedSlot.startHour, suggestedSlot.endHour)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setStartHour(suggestedSlot.startHour);
                            setEndHour(suggestedSlot.endHour);
                          }}
                          className="px-2.5 py-1 rounded-md bg-[#FCFBF8] border border-[#C7A19E] text-[#7D423F] font-medium hover:bg-[#EFECE5] cursor-pointer"
                        >
                          套用建議時段
                        </button>
                      </div>
                    ) : (
                      <p className="mt-1">該空間本日剩餘連續空檔不足，建議更換日期或空間。</p>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="px-3.5 py-2.5 rounded-xl bg-[#E5ECE7] border border-[#C8D7CD] text-xs text-[#3D5849] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  時段確認可用：{date} {formatTimeRange(startHour, endHour)}（{activeSpace.name}）
                </span>
              </div>
            )}

            {/* Certification Notice */}
            {activeSpace.requiresCert && (
              <div
                className={`px-3.5 py-2.5 rounded-xl border text-xs flex items-center gap-2 ${
                  hasCert
                    ? 'bg-[#F6F4F0] border-[#DFDAD0] text-[#5C625D]'
                    : 'bg-[#F2EAE0] border-[#DEC8AC] text-[#7C5934]'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  {hasCert
                    ? `系統已驗證您持有「${activeSpace.certName}」，符合申請資格。`
                    : `提醒：此空間需「${activeSpace.certName}」，助教初審時可能會要求補充講習證明或陪同操作。`}
                </span>
              </div>
            )}
          </div>

          {/* Applicant & Purpose Details */}
          <div className="pt-4 border-t border-[#EFECE5] space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="applicant-name" className="block text-xs font-medium text-[#5C625D] mb-1.5">
                  申請人姓名
                </label>
                <input
                  id="applicant-name"
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg text-[#2D322E] focus:outline-none focus:ring-2 focus:ring-[#546A5E]"
                />
              </div>
              <div>
                <label htmlFor="applicant-sid" className="block text-xs font-medium text-[#5C625D] mb-1.5">
                  學號
                </label>
                <input
                  id="applicant-sid"
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg text-[#2D322E] focus:outline-none focus:ring-2 focus:ring-[#546A5E]"
                />
              </div>
              <div>
                <label htmlFor="booking-attendees" className="block text-xs font-medium text-[#5C625D] mb-1.5">
                  使用人數（上限 {activeSpace.capacity}）
                </label>
                <input
                  id="booking-attendees"
                  type="number"
                  min={1}
                  max={activeSpace.capacity}
                  value={attendees}
                  onChange={(e) => setAttendees(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 text-sm font-mono-tabular bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg text-[#2D322E] focus:outline-none focus:ring-2 focus:ring-[#546A5E]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="purpose-category" className="block text-xs font-medium text-[#5C625D] mb-1.5">
                  用途分類
                </label>
                <select
                  id="purpose-category"
                  value={purposeCategory}
                  onChange={(e) => setPurposeCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg text-[#2D322E] focus:outline-none focus:ring-2 focus:ring-[#546A5E]"
                >
                  {PURPOSE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="booking-advisor" className="block text-xs font-medium text-[#5C625D] mb-1.5">
                  指導教授 / 負責老師
                </label>
                <input
                  id="booking-advisor"
                  type="text"
                  value={advisor}
                  onChange={(e) => setAdvisor(e.target.value)}
                  placeholder="例如：吳宗憲 教授"
                  className="w-full px-3 py-2 text-sm bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg text-[#2D322E] focus:outline-none focus:ring-2 focus:ring-[#546A5E]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="course-project" className="block text-xs font-medium text-[#5C625D] mb-1.5">
                課程名稱 / 專題製作內容
              </label>
              <input
                id="course-project"
                type="text"
                value={courseOrProject}
                onChange={(e) => setCourseOrProject(e.target.value)}
                placeholder="例如：產品設計（三）— 桌面照明燈具壓克力機構切割"
                required
                className="w-full px-3.5 py-2.5 text-sm bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg text-[#2D322E] placeholder:text-[#828780] focus:outline-none focus:ring-2 focus:ring-[#546A5E]"
              />
            </div>
          </div>

          {/* Equipment Checklist */}
          <div className="pt-4 border-t border-[#EFECE5] space-y-2.5">
            <span className="block text-xs font-medium text-[#5C625D]">
              預計使用機台 / 設備勾選（可複選）
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {activeSpace.equipment.map((eq) => {
                const checked = selectedEquipment.includes(eq.name);
                return (
                  <label
                    key={eq.id}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border text-xs cursor-pointer transition-colors ${
                      checked
                        ? 'bg-[#E5ECE7]/70 border-[#546A5E] text-[#2D322E]'
                        : 'bg-[#F6F4F0] border-[#DFDAD0] text-[#5C625D] hover:bg-[#EFECE5]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleEquipment(eq.name)}
                      className="mt-0.5 accent-[#546A5E]"
                    />
                    <div>
                      <div className="font-medium text-[#2D322E]">{eq.name}</div>
                      <div className="text-[11px] text-[#828780]">{eq.spec}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Notes & Safety Agreement */}
          <div className="pt-4 border-t border-[#EFECE5] space-y-3">
            <div>
              <label htmlFor="booking-notes" className="block text-xs font-medium text-[#5C625D] mb-1.5">
                加工材質與其他備註（選填）
              </label>
              <textarea
                id="booking-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="註明預計使用材料（如椴木、壓克力厚度）或特殊器材需求..."
                className="w-full px-3.5 py-2 text-sm bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg text-[#2D322E] placeholder:text-[#828780] focus:outline-none focus:ring-2 focus:ring-[#546A5E]"
              />
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#2D322E] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={safetyAgreed}
                onChange={(e) => setSafetyAgreed(e.target.checked)}
                className="mt-0.5 accent-[#546A5E]"
              />
              <span className="leading-relaxed">
                我已詳閱「{activeSpace.name}」安全使用規範，承諾依規定配戴防護具並於使用結束後完成環境清潔與設備歸位。
              </span>
            </label>
          </div>

          {validationError && (
            <div className="p-3 rounded-lg bg-[#F1E3E2] border border-[#DFC0BE] text-xs text-[#7D423F] flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Actions */}
          <div className="pt-3 border-t border-[#E0DBD1] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#5C625D] hover:text-[#2D322E] bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg cursor-pointer"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={Boolean(conflict)}
              className="px-5 py-2 text-sm font-medium text-[#FCFBF8] bg-[#546A5E] hover:bg-[#45584E] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
            >
              {editingBooking ? '儲存修改並重新送審' : '提交租借申請'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
