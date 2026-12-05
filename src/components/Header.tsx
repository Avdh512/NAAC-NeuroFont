import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Accessibility, Github, Menu, Settings, Sun, Moon, X } from 'lucide-react';
import { usePreferences } from '../context/preferences-context';
import { Logo } from './ui/Logo';
import { A11yPanel } from './A11yPanel';
import { cn } from '../lib/cn';
import { REPO_URL } from '../core/meta';

const NAV = [
  { to: '/', label: 'Home', end: true },
  { to: '/write', label: 'Write' },
  { to: '/playground', label: 'Reading' },
  { to: '/analyzer', label: 'Analyzer' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/docs', label: 'Docs' },
];

export function Header() {
  const [menuPath, setMenuPath] = useState<string | null>(null);
  const [a11yOpen, setA11yOpen] = useState(false);
  const { preferences, resolvedTheme, setPreference } = usePreferences();
  const location = useLocation();
  // Tie the menu to the route it was opened on: navigation closes it without
  // a state-setting effect.
  const menuOpen = menuPath === location.pathname;
  const closeMenu = () => setMenuPath(null);
  const toggleMenu = () => setMenuPath(menuOpen ? null : location.pathname);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuPath(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'rounded-md px-3 py-2 text-sm font-semibold transition-colors',
      isActive ? 'bg-brand/10 text-brand' : 'text-muted hover:bg-surface-2 hover:text-ink',
    );

  return (
    <header className="site-header">
      <div className="container-nf flex h-16 items-center justify-between gap-3">
        <Link to="/" className="flex shrink-0 items-center gap-2.5 rounded-md py-1">
          <Logo className="h-9 w-9" />
          <span className="flex flex-col leading-none">
            <span className="font-display text-lg font-semibold tracking-tight text-ink">
              NeuroFont
            </span>
            <span className="mt-1 text-[0.62rem] font-bold uppercase tracking-[0.18em] text-muted">
              write + read
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setPreference('theme', resolvedTheme === 'dark' ? 'light' : 'dark')}
            aria-label={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Moon className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setA11yOpen(true)}
            aria-label="Accessibility and reading comfort settings"
            aria-haspopup="dialog"
            title="Accessibility settings"
          >
            <Accessibility className="h-5 w-5" aria-hidden="true" />
          </button>
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              cn('icon-btn hidden sm:inline-flex', isActive && 'bg-surface-2')
            }
            aria-label="Profiles and settings"
            title="Profiles and settings"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </NavLink>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="icon-btn hidden lg:inline-flex"
            aria-label="NeuroFont on GitHub (opens in a new tab)"
          >
            <Github className="h-5 w-5" aria-hidden="true" />
          </a>
          <button
            type="button"
            className="icon-btn lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={toggleMenu}
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen ? (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="border-t border-line bg-surface px-4 pb-4 pt-2 lg:hidden"
        >
          <ul className="flex flex-col">
            {NAV.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    cn(
                      'block rounded-md px-3 py-3 text-base font-semibold',
                      isActive ? 'bg-brand/10 text-brand' : 'text-ink hover:bg-surface-2',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li>
              <NavLink
                to="/settings"
                onClick={closeMenu}
                className="block rounded-md px-3 py-3 text-base font-semibold text-ink hover:bg-surface-2"
              >
                Profiles &amp; settings
              </NavLink>
            </li>
            <li>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-center gap-2 rounded-md px-3 py-3 text-base font-semibold text-ink hover:bg-surface-2"
              >
                <Github className="h-5 w-5" aria-hidden="true" /> GitHub
              </a>
            </li>
          </ul>
        </nav>
      ) : null}

      <A11yPanel open={a11yOpen} onClose={() => setA11yOpen(false)} />
      <span className="sr-only" aria-live="polite">
        {preferences.highContrast ? 'High contrast is on' : ''}
      </span>
    </header>
  );
}
