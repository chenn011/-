import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ActiveView } from '../types';

interface TopNavProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onOpenBookingModal: () => void;
}

const NAV_ITEMS: { id: ActiveView; label: string }[] = [
  { id: 'spaces', label: '空間總覽' },
  { id: 'availability', label: '使用狀況' },
  { id: 'approvals', label: '審核進度' },
  { id: 'my_bookings', label: '我的預約' },
];

export const TopNav: React.FC<TopNavProps> = ({
  activeView,
  onNavigate,
  onOpenBookingModal,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (view: ActiveView) => {
    onNavigate(view);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F6F4F0]/95 backdrop-blur-sm border-b border-[#E0DBD1]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('spaces')}
          className="text-lg font-display font-semibold tracking-tight text-[#2D322E] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#546A5E] rounded"
        >
          工設系空間預約
        </button>

        {/* Zone 2: 4 single-line navigation links */}
        <nav aria-label="主要導覽" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#546A5E] rounded ${
                  isActive
                    ? 'text-[#2D322E]'
                    : 'text-[#5C625D] hover:text-[#2D322E]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[#546A5E]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary CTA + Mobile Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenBookingModal}
            className="px-4 py-2 text-sm font-medium text-[#FCFBF8] bg-[#546A5E] hover:bg-[#45584E] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#546A5E]"
          >
            申請租借空間
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? '關閉選單' : '開啟選單'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-lg border border-[#E0DBD1] text-[#2D322E] hover:bg-[#EFECE5] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E0DBD1] bg-[#FCFBF8] px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#E5ECE7] text-[#2D322E]'
                    : 'text-[#5C625D] hover:bg-[#EFECE5] hover:text-[#2D322E]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
