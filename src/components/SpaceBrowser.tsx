import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { Booking, Space, SpaceCategory } from '../types';
import { CURRENT_HOUR, TODAY_DATE } from '../data/mockData';
import { formatTimeRange, isSpaceCurrentlyOccupied } from '../utils/bookingUtils';
import { SpaceMedia } from './SpaceBlueprintSvg';

interface SpaceBrowserProps {
  spaces: Space[];
  bookings: Booking[];
  onSelectSpace: (space: Space) => void;
  onQuickBook: (spaceId: string) => void;
  onGoToAvailability: () => void;
}

const CATEGORY_TABS: { id: 'all' | SpaceCategory; label: string }[] = [
  { id: 'all', label: '全部空間' },
  { id: 'wood_metal', label: '實體製作工坊' },
  { id: 'digital_fab', label: '數位製造與原型' },
  { id: 'photo_finish', label: '攝影與表面處理' },
  { id: 'critique_studio', label: '評圖與討論教室' },
];

export const SpaceBrowser: React.FC<SpaceBrowserProps> = ({
  spaces,
  bookings,
  onSelectSpace,
  onQuickBook,
  onGoToAvailability,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<'all' | SpaceCategory>('all');
  const [capacityFilter, setCapacityFilter] = useState<'all' | 'small' | 'medium' | 'large'>('all');
  const [certFilter, setCertFilter] = useState<'all' | 'free' | 'cert'>('all');
  const [onlyAvailableNow, setOnlyAvailableNow] = useState(false);

  const occupancyMap = useMemo(() => {
    const map = new Map<string, Booking | undefined>();
    spaces.forEach((sp) => {
      map.set(sp.id, isSpaceCurrentlyOccupied(bookings, sp.id, TODAY_DATE, CURRENT_HOUR));
    });
    return map;
  }, [spaces, bookings]);

  const metrics = useMemo(() => {
    const totalSpaces = spaces.length;
    const freeNowCount = spaces.filter((sp) => !occupancyMap.get(sp.id)).length;
    const todayBookingsCount = bookings.filter(
      (b) => b.date === TODAY_DATE && (b.status === 'approved' || b.status === 'in_use')
    ).length;
    const myPendingCount = bookings.filter(
      (b) => b.isOwnBooking && (b.status === 'submitted' || b.status === 'ta_reviewed')
    ).length;
    return { totalSpaces, freeNowCount, todayBookingsCount, myPendingCount };
  }, [spaces, occupancyMap, bookings]);

  const filteredSpaces = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return spaces.filter((sp) => {
      if (category !== 'all' && sp.category !== category) return false;
      if (capacityFilter === 'small' && sp.capacity > 10) return false;
      if (capacityFilter === 'medium' && (sp.capacity <= 10 || sp.capacity > 20)) return false;
      if (capacityFilter === 'large' && sp.capacity <= 20) return false;
      if (certFilter === 'free' && sp.requiresCert) return false;
      if (certFilter === 'cert' && !sp.requiresCert) return false;
      if (onlyAvailableNow && occupancyMap.get(sp.id)) return false;

      if (q) {
        const hay = [
          sp.code,
          sp.name,
          sp.categoryLabel,
          sp.description,
          ...sp.equipment.map((e) => `${e.name} ${e.spec}`),
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [spaces, searchQuery, category, capacityFilter, certFilter, onlyAvailableNow, occupancyMap]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    category !== 'all' ||
    capacityFilter !== 'all' ||
    certFilter !== 'all' ||
    onlyAvailableNow;

  const resetFilters = () => {
    setSearchQuery('');
    setCategory('all');
    setCapacityFilter('all');
    setCertFilter('all');
    setOnlyAvailableNow(false);
  };

  return (
    <section aria-labelledby="spaces-heading" className="space-y-8">
      {/* Page Header & Hero Intro */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E0DBD1]">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-medium tracking-wide text-[#5C625D]">
            工業設計學系 · 設計館空間與工坊調度中心
          </p>
          <h1
            id="spaces-heading"
            className="text-2xl sm:text-3xl font-display font-semibold text-[#2D322E] tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            尋找適合的教室及專業工作空間
          </h1>
          <p className="text-sm sm:text-base text-[#5C625D] leading-relaxed">
            依製程設備、容納人數與機台安全認證快速篩選系館空間，檢視即時佔用情形並線上提交租借申請。
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onGoToAvailability}
            className="px-4 py-2 text-sm font-medium text-[#2D322E] bg-[#FCFBF8] border border-[#D8D2C7] hover:bg-[#EFECE5] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            查看今日空間時間軸
          </button>
        </div>
      </div>

      {/* 4-Column Summary Strip (flat surface with hairline dividers) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-[#FCFBF8] border border-[#E0DBD1] rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-[#E0DBD1]">
        <div className="p-5">
          <p className="text-xs text-[#5C625D]">系館開放空間</p>
          <p className="mt-1.5 text-2xl font-display font-semibold text-[#2D322E] tabular-nums">
            {metrics.totalSpaces} <span className="text-sm font-normal text-[#828780]">間</span>
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#5C625D]">此刻空閒可借（14:00）</p>
          <p className="mt-1.5 text-2xl font-display font-semibold text-[#456353] tabular-nums">
            {metrics.freeNowCount} <span className="text-sm font-normal text-[#828780]">間</span>
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#5C625D]">今日已核准時段</p>
          <p className="mt-1.5 text-2xl font-display font-semibold text-[#445E72] tabular-nums">
            {metrics.todayBookingsCount} <span className="text-sm font-normal text-[#828780]">筆</span>
          </p>
        </div>
        <div className="p-5">
          <p className="text-xs text-[#5C625D]">我的審核中申請</p>
          <p className="mt-1.5 text-2xl font-display font-semibold text-[#85613B] tabular-nums">
            {metrics.myPendingCount} <span className="text-sm font-normal text-[#828780]">件</span>
          </p>
        </div>
      </div>

      {/* Search & Multi-Dimensional Filter Toolbar */}
      <div className="bg-[#FCFBF8] border border-[#E0DBD1] rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#828780] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜尋教室名稱、編號或設備（例如：雷射切割、帶鋸機、無縫白牆、3D列印）..."
              aria-label="搜尋教室或設備"
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg text-[#2D322E] placeholder:text-[#828780] focus:outline-none focus:ring-2 focus:ring-[#546A5E] focus:bg-[#FCFBF8] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="清除搜尋文字"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#828780] hover:text-[#2D322E] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Dropdowns & Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs text-[#5C625D] mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              <span>條件篩選</span>
            </div>

            <select
              value={capacityFilter}
              onChange={(e) => setCapacityFilter(e.target.value as typeof capacityFilter)}
              aria-label="依容納人數篩選"
              className="px-3 py-2 text-sm bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg text-[#2D322E] focus:outline-none focus:ring-2 focus:ring-[#546A5E] cursor-pointer"
            >
              <option value="all">容納人數：不限</option>
              <option value="small">小組討論（10 人以下）</option>
              <option value="medium">中型工坊（11–20 人）</option>
              <option value="large">大型講堂（20 人以上）</option>
            </select>

            <select
              value={certFilter}
              onChange={(e) => setCertFilter(e.target.value as typeof certFilter)}
              aria-label="依認證門檻篩選"
              className="px-3 py-2 text-sm bg-[#F6F4F0] border border-[#DFDAD0] rounded-lg text-[#2D322E] focus:outline-none focus:ring-2 focus:ring-[#546A5E] cursor-pointer"
            >
              <option value="all">認證需求：全部</option>
              <option value="free">免認證即可申請</option>
              <option value="cert">需完成機台安全講習</option>
            </select>

            <button
              type="button"
              onClick={() => setOnlyAvailableNow((prev) => !prev)}
              aria-pressed={onlyAvailableNow}
              className={`px-3 py-2 text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                onlyAvailableNow
                  ? 'bg-[#E5ECE7] border-[#546A5E] text-[#3B5446]'
                  : 'bg-[#F6F4F0] border-[#DFDAD0] text-[#5C625D] hover:text-[#2D322E]'
              }`}
            >
              僅顯示目前空閒
            </button>
          </div>
        </div>

        {/* Category Segmented Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#EFECE5]">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFECE5] rounded-lg">
            {CATEGORY_TABS.map((tab) => {
              const active = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#FCFBF8] text-[#2D322E] shadow-xs'
                      : 'text-[#5C625D] hover:text-[#2D322E]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-[#5C625D] tabular-nums">
            <span>符合條件：{filteredSpaces.length} 間空間</span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[#546A5E] hover:underline font-medium cursor-pointer"
              >
                重設篩選
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Space Grid */}
      {filteredSpaces.length === 0 ? (
        <div className="bg-[#FCFBF8] border border-[#E0DBD1] rounded-xl p-12 text-center space-y-3">
          <p className="text-base font-medium text-[#2D322E]">找不到符合目前條件的教室或工作空間</p>
          <p className="text-sm text-[#5C625D]">
            請嘗試放寬關鍵字、容納人數上限，或取消「僅顯示目前空閒」篩選條件。
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 text-sm font-medium text-[#FCFBF8] bg-[#546A5E] hover:bg-[#45584E] rounded-lg transition-colors cursor-pointer"
            >
              顯示全部 8 間空間
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSpaces.map((space) => {
            const currentBooking = occupancyMap.get(space.id);
            const isOccupied = Boolean(currentBooking);

            return (
              <article
                key={space.id}
                className="group bg-[#FCFBF8] border border-[#E0DBD1] rounded-xl overflow-hidden flex flex-col transition-colors hover:border-[#C5BEB2]"
              >
                {/* 4:3 Image or Architectural SVG */}
                <button
                  type="button"
                  onClick={() => onSelectSpace(space)}
                  className="block w-full aspect-[4/3] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#546A5E]"
                >
                  <SpaceMedia space={space} className="w-full h-full" />
                </button>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col">
                  {/* Quiet 1-line unboxed metadata kicker (Zero-pill discipline) */}
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5C625D]">
                    <span className="font-mono-tabular truncate">
                      {space.code} · {space.building} {space.floor} · 容納 {space.capacity} 人
                    </span>
                    {/* Unboxed semantic status with explicit icon + text */}
                    {isOccupied ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#8B4D4A] whitespace-nowrap shrink-0">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        使用中
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#456353] whitespace-nowrap shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        目前空閒
                      </span>
                    )}
                  </div>

                  {/* Title */}
                  <h2 className="mt-2 text-lg font-display font-semibold text-[#2D322E] leading-snug">
                    <button
                      type="button"
                      onClick={() => onSelectSpace(space)}
                      className="text-left hover:text-[#546A5E] transition-colors cursor-pointer"
                    >
                      {space.name}
                    </button>
                  </h2>

                  {/* Description */}
                  <p className="mt-2 text-sm text-[#5C625D] leading-relaxed line-clamp-2">
                    {space.description}
                  </p>

                  {/* Key Equipment Summary (unboxed inline list) */}
                  <div className="mt-4 pt-3 border-t border-[#EFECE5] text-xs text-[#5C625D] space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#828780] shrink-0">主要設備</span>
                      <span className="text-right text-[#2D322E] truncate">
                        {space.equipment.slice(0, 2).map((eq) => eq.name).join(' · ')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#828780] shrink-0">借用資格</span>
                      <span className="inline-flex items-center gap-1 text-right text-[#2D322E] truncate">
                        {space.requiresCert && (
                          <ShieldCheck className="w-3.5 h-3.5 text-[#85613B] shrink-0" aria-hidden="true" />
                        )}
                        {space.requiresCert ? `需「${space.certName}」` : '全系師生免認證申請'}
                      </span>
                    </div>
                    {currentBooking && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#828780] shrink-0">目前時段</span>
                        <span className="text-right text-[#8B4D4A] font-mono-tabular truncate">
                          {formatTimeRange(currentBooking.startHour, currentBooking.endHour)} · {currentBooking.purposeCategory}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Actions */}
                  <div className="mt-auto pt-4 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectSpace(space)}
                      className="flex-1 px-3 py-2 text-xs font-medium text-[#2D322E] bg-[#F6F4F0] hover:bg-[#EFECE5] border border-[#DFDAD0] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      設備與今日時段
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickBook(space.id)}
                      className="flex-1 px-3 py-2 text-xs font-medium text-[#FCFBF8] bg-[#546A5E] hover:bg-[#45584E] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      申請租借
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
