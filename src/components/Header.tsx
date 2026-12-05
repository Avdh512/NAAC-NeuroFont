import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Accessibility, Menu, Moon, PenLine, Settings, Sun, X } from 'lucide-react';
import { usePreferences } from '../context/preferences-context';
import { Logo } from './ui/Logo';
import { A11yPanel } from './A11yPanel';
import { LinkButton } from './ui/Button';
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
      'border-b-2 pb-1 pt-0.5 font-heading text-sm font-medium tracking-tight transition-colors',
      isActive
        ? 'border-accent text-ink'
        : 'border-transparent text-muted hover:border-line hover:text-ink',
    );

  return (
    <header className="site-header">
      <div className="container-nf flex h-16 items-center justify-between gap-2 sm:h-[4.5rem] sm:gap-4">
        <Link to="/" className="flex min-w-0 shrink-0 items-center gap-2.5">
          <Logo className="h-9 w-9 shrink-0 sm:h-10 sm:w-10" />
          <span className="flex min-w-0 flex-col leading-none max-[300px]:hidden">
            <span className="font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              NeuroFont
            </span>
            <span className="mt-1 hidden font-mono text-[0.58rem] font-bold uppercase tracking-[0.22em] text-muted sm:block">
              write + read
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-5 lg:flex">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <LinkButton to="/write" variant="accent" size="sm" className="hidden md:inline-flex">
            <PenLine className="h-4 w-4" aria-hidden="true" /> Open studio
          </LinkButton>
          <button
            type="button"
            className="icon-btn hidden sm:inline-flex"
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
              cn('icon-btn hidden sm:inline-flex', isActive && 'border-ink bg-surface-2')
            }
            aria-label="Profiles and settings"
            title="Profiles and settings"
          >
            <Settings className="h-5 w-5" aria-hidden="true" />
          </NavLink>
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
          className="border-t border-line bg-canvas px-4 pb-5 pt-2 lg:hidden"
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
                      'block border-l-2 px-4 py-3 font-heading text-base font-medium',
                      isActive
                        ? 'border-accent bg-surface-2 text-ink'
                        : 'border-transparent text-ink hover:border-line hover:bg-surface-2',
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
                className="block border-l-2 border-transparent px-4 py-3 font-heading text-base font-medium text-ink hover:border-line hover:bg-surface-2"
              >
                Profiles &amp; settings
              </NavLink>
            </li>
            <li>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer noopener"
                className="block border-l-2 border-transparent px-4 py-3 font-heading text-base font-medium text-ink hover:border-line hover:bg-surface-2"
              >
                GitHub
              </a>
            </li>
          </ul>
          <LinkButton to="/write" variant="accent" className="mt-3 w-full" onClick={closeMenu}>
            <PenLine className="h-4 w-4" aria-hidden="true" /> Open the studio
          </LinkButton>
        </nav>
      ) : null}

      <A11yPanel open={a11yOpen} onClose={() => setA11yOpen(false)} />
      <span className="sr-only" aria-live="polite">
        {preferences.highContrast ? 'High contrast is on' : ''}
      </span>
    </header>
  );
}
