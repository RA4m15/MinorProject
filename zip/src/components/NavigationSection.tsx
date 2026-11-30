import React, { memo } from 'react';

export type NavTab = 'home' | 'appointments' | 'services' | 'notices' | 'more';

interface NavigationSectionProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onCallReception: () => void;
  unreadNoticesCount?: number;
  className?: string;
}

export const NavigationSection: React.FC<NavigationSectionProps> = memo(
  function NavigationSection({
    activeTab,
    onSelectTab,
    onCallReception,
    unreadNoticesCount = 2,
    className = '',
  }) {
    return (
      <aside
        aria-label="Quick Navigation"
        className={`flex flex-col gap-3.5 w-60 select-none ${className}`}
      >
        {/* Top Card: Main Navigation Menu matching user design with Lumi theme */}
        <nav className="bg-surface-container-lowest/85 backdrop-blur-xl border border-primary/10 rounded-[1.75rem] p-3.5 shadow-[0_8px_30px_rgba(92,76,179,0.07)] flex flex-col gap-1.5 transition-all">
          {/* Home */}
          <button
            type="button"
            onClick={() => onSelectTab('home')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-2xl transition-all duration-200 cursor-pointer ${
              activeTab === 'home'
                ? 'bg-primary-fixed/50 text-primary font-bold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low font-medium'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                activeTab === 'home'
                  ? 'bg-gradient-to-br from-primary to-primary-container text-white shadow-md shadow-primary/25'
                  : 'bg-surface-container text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[19px]">home</span>
            </div>
            <span className="text-xs tracking-tight">Home</span>
          </button>

          {/* Appointments */}
          <button
            type="button"
            onClick={() => onSelectTab('appointments')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-2xl transition-all duration-200 cursor-pointer ${
              activeTab === 'appointments'
                ? 'bg-primary-fixed/50 text-primary font-bold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low font-medium'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                activeTab === 'appointments'
                  ? 'bg-gradient-to-br from-primary to-primary-container text-white shadow-md shadow-primary/25'
                  : 'bg-surface-container text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[19px]">calendar_month</span>
            </div>
            <span className="text-xs tracking-tight">Appointments</span>
          </button>

          {/* Services */}
          <button
            type="button"
            onClick={() => onSelectTab('services')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-2xl transition-all duration-200 cursor-pointer ${
              activeTab === 'services'
                ? 'bg-primary-fixed/50 text-primary font-bold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low font-medium'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                activeTab === 'services'
                  ? 'bg-gradient-to-br from-primary to-primary-container text-white shadow-md shadow-primary/25'
                  : 'bg-surface-container text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[19px]">grid_view</span>
            </div>
            <span className="text-xs tracking-tight">Services</span>
          </button>

          {/* Notices */}
          <button
            type="button"
            onClick={() => onSelectTab('notices')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-2xl transition-all duration-200 cursor-pointer ${
              activeTab === 'notices'
                ? 'bg-primary-fixed/50 text-primary font-bold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low font-medium'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                  activeTab === 'notices'
                    ? 'bg-gradient-to-br from-primary to-primary-container text-white shadow-md shadow-primary/25'
                    : 'bg-surface-container text-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-[19px]">notifications</span>
              </div>
              <span className="text-xs tracking-tight">Notices</span>
            </div>
            {unreadNoticesCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-secondary text-on-secondary text-[10px] font-bold flex items-center justify-center">
                {unreadNoticesCount}
              </span>
            )}
          </button>

          {/* More */}
          <button
            type="button"
            onClick={() => onSelectTab('more')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-2xl transition-all duration-200 cursor-pointer ${
              activeTab === 'more'
                ? 'bg-primary-fixed/50 text-primary font-bold shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low font-medium'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                activeTab === 'more'
                  ? 'bg-gradient-to-br from-primary to-primary-container text-white shadow-md shadow-primary/25'
                  : 'bg-surface-container text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[19px]">more_horiz</span>
            </div>
            <span className="text-xs tracking-tight">More</span>
          </button>
        </nav>

        {/* Bottom Card: Urgent Help & Call Reception matching user image with Lumi theme */}
        <div className="bg-surface-container-lowest/85 backdrop-blur-xl border border-primary/10 rounded-[1.75rem] p-4 shadow-[0_8px_30px_rgba(92,76,179,0.07)] flex flex-col transition-all">
          <p className="text-xs font-bold text-on-surface tracking-tight">Need urgent help?</p>

          <button
            type="button"
            onClick={onCallReception}
            title="Call Front Desk Reception"
            className="mt-3 w-full bg-surface-container-low hover:bg-surface-container hover:shadow-md transition-all duration-200 rounded-2xl p-1.5 pl-3.5 flex items-center justify-between border border-outline-variant/30 cursor-pointer group"
          >
            <div className="flex items-center gap-2 text-primary font-bold text-xs tracking-tight">
              <span className="material-symbols-outlined text-[16px]">call</span>
              <span>Call Reception</span>
            </div>
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary to-primary-container text-white flex items-center justify-center shadow-md shadow-primary/30 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-[16px]">phone_in_talk</span>
            </div>
          </button>
        </div>
      </aside>
    );
  }
);
