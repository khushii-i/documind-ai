import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  FileText,
  History,
  LayoutDashboard,
  Settings,
  X,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const WORKSPACE_NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/summarize', label: 'Summarize Document', icon: FileText },
  { to: '/history', label: 'Summary History', icon: History },
];

const SYSTEM_NAV = [
  { to: '/about', label: 'About Project', icon: BookOpen },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { backendConfig } = useAppContext();

  const renderNavLink = (item: {
    to: string;
    label: string;
    icon: typeof LayoutDashboard;
    end?: boolean;
  }) => {
    const Icon = item.icon;
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        onClick={onCloseMobile}
        className={({ isActive }) =>
          `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 whitespace-nowrap ${
            isActive
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`
        }
      >
        {({ isActive }) => (
          <>
            <Icon
              className={`h-4 w-4 shrink-0 transition-colors ${
                isActive
                  ? 'text-indigo-300'
                  : 'text-slate-400 group-hover:text-slate-700'
              }`}
            />
            <span className="truncate">{item.label}</span>
          </>
        )}
      </NavLink>
    );
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-slate-200 bg-white">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
        <NavLink
          to="/"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-slate-900 to-indigo-900 text-white shadow-xs">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                d="M6 4h8l4 4v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <path
                d="M9 12h6M9 16h4"
                stroke="#A5B4FC"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            DocuMind AI
          </span>
        </NavLink>

        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Primary Navigation" className="flex-1 space-y-6 px-3 py-5">
        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wide text-slate-400">
            Workspace
          </p>
          <div className="space-y-1">{WORKSPACE_NAV.map(renderNavLink)}</div>
        </div>

        <div>
          <p className="mb-2 px-3 text-[11px] font-semibold tracking-wide text-slate-400">
            Project & System
          </p>
          <div className="space-y-1">{SYSTEM_NAV.map(renderNavLink)}</div>
        </div>
      </nav>

      <div className="border-t border-slate-200 p-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
          <p className="text-[11px] font-medium text-slate-500">
            Active Engine
          </p>
          <p className="mt-0.5 truncate text-xs font-semibold text-slate-900">
            {backendConfig
              ? backendConfig.aiAvailable
                ? 'Gemini AI Connected'
                : 'Demo Mode · Extractive NLP'
              : 'Connecting…'}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">{sidebarContent}</aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw]">{sidebarContent}</aside>
        </div>
      )}
    </>
  );
}
