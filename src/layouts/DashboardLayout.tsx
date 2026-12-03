import React, { useState } from 'react';
import {
  Bot,
  BookOpen,
  Briefcase,
  Compass,
  FolderGit2,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  RotateCcw,
  UserCircle,
  X,
} from 'lucide-react';
import { BrandMark } from '../components/Logo';
import { type DashboardTab, useCareer } from '../context/CareerContext';

const NAV_ITEMS: { id: DashboardTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'discovery', label: 'Career Discovery', icon: Compass },
  { id: 'roadmap', label: 'Career Roadmap', icon: Map },
  { id: 'learn', label: 'Learn & Upskill', icon: BookOpen },
  { id: 'projects', label: 'Project Builder', icon: FolderGit2 },
  { id: 'opportunities', label: 'Opportunities', icon: Briefcase },
  { id: 'agent', label: 'AI Career Agent', icon: Bot },
  { id: 'profile', label: 'Profile & GitHub', icon: UserCircle },
];

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const {
    user,
    workspace,
    activeTab,
    setActiveTab,
    logout,
    resetDemo,
    busyAction,
    errorBanner,
    clearError,
  } = useCareer();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Dashboard';

  const handleSelect = (tab: DashboardTab) => {
    setActiveTab(tab);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC] flex">
      {/* Desktop Deep Navy Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#11162B] text-white border-r border-slate-800">
        <div className="px-5 py-5 border-b border-white/10">
          <BrandMark dark />
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          {user?.isDemo && (
            <button
              type="button"
              onClick={() => resetDemo()}
              disabled={Boolean(busyAction)}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-violet-200 bg-white/8 hover:bg-white/12 rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Demo Journey</span>
            </button>
          )}

          <div className="flex items-center gap-3">
            {user?.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={workspace?.profile.name || user.name}
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-full object-cover shrink-0 bg-slate-800"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-violet-700 text-white flex items-center justify-center text-xs font-bold shrink-0">
                {(workspace?.profile.name || user?.name || 'S').slice(0, 1).toUpperCase()}
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">
                {workspace?.profile.name || user?.name}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {workspace?.profile.educationLevel}
                {user?.isDemo ? ' · Demo' : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Log out"
              aria-label="Log out"
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-[#11162B] text-white flex flex-col z-10">
            <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
              <BrandMark dark />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="p-2 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      active
                        ? 'bg-violet-600 text-white'
                        : 'text-slate-300 hover:bg-white/8 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-white/10 flex items-center justify-between">
              <span className="text-xs text-slate-300 truncate">
                {workspace?.profile.name || user?.name}
              </span>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-white"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-[#F8F7FC]/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 -ml-1 text-slate-700 hover:text-slate-900 rounded-lg hover:bg-slate-200/60"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 flex items-center gap-2 truncate">
              <span className="hidden sm:inline">CareerOS AI</span>
              <span className="hidden sm:inline" aria-hidden="true">/</span>
              <span className="font-display font-semibold text-slate-900 truncate">
                {activeLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {busyAction && (
              <span className="text-xs font-medium text-violet-700 hidden sm:inline">
                {busyAction}
              </span>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('agent')}
              className="inline-flex items-center gap-2 px-3.5 py-2 bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Ask AI Agent</span>
            </button>
          </div>
        </header>

        {errorBanner && (
          <div className="mx-4 sm:mx-8 mt-4 p-3.5 rounded-xl bg-red-50 border border-red-200 flex items-center justify-between gap-4 text-xs text-red-800">
            <span className="font-medium">{errorBanner}</span>
            <button
              type="button"
              onClick={clearError}
              className="text-red-700 hover:text-red-900 font-semibold shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
