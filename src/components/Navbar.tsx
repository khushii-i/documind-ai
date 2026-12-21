import { Menu, Plus } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

interface NavbarProps {
  onOpenMobileMenu: () => void;
}

const ROUTE_TITLES: Record<string, { section: string; title: string }> = {
  '/': { section: 'Workspace', title: 'Dashboard' },
  '/summarize': { section: 'Workspace', title: 'Summarize Document' },
  '/history': { section: 'Archive', title: 'Summary History' },
  '/about': { section: 'Academic Documentation', title: 'About Project' },
  '/settings': { section: 'Preferences', title: 'Settings' },
};

export function Navbar({ onOpenMobileMenu }: NavbarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const routeMeta = ROUTE_TITLES[location.pathname] ?? {
    section: 'Workspace',
    title: 'DocuMind AI',
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-8 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-slate-500 sm:inline whitespace-nowrap">
            {routeMeta.section}
          </span>
          <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
            /
          </span>
          <span className="truncate font-display font-semibold text-slate-900">
            {routeMeta.title}
          </span>
        </nav>
      </div>

      <div className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={() => navigate('/summarize')}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>New Summary</span>
        </button>
      </div>
    </header>
  );
}
