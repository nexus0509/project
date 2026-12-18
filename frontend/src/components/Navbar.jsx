import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useSiteContent } from '../content/SiteContentProvider';
import { clearAllUserData, isTokenValid, readUserFromLocal } from '../domAuth/session';
import { logoutUser } from '../services/authService';
import Logo from '../assets/logo.png';

export default function Navbar() {
  const { text } = useSiteContent();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [currentUser, setCurrentUser] = useState(() => (
    isTokenValid() ? readUserFromLocal() : null
  ));
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const syncAuthState = () => {
      setCurrentUser(isTokenValid() ? readUserFromLocal() : null);
    };

    window.addEventListener('auth-change', syncAuthState);
    window.addEventListener('storage', syncAuthState);
    return () => {
      window.removeEventListener('auth-change', syncAuthState);
      window.removeEventListener('storage', syncAuthState);
    };
  }, []);

  const dashboardPath = currentUser?.role === 'admin' ? '/admin-dashboard' : '/student-dashboard';
  const navItems = currentUser
    ? [
        { to: dashboardPath, label: 'Dashboard' },
        { to: '/application-paths', label: text('nav.applicationPaths', 'Application Paths') },
      ]
    : [
        { to: '/', label: text('nav.home', 'Home') },
        { to: '/about', label: 'About' },
        { to: '/services', label: 'Services' },
        { to: '/application-paths', label: text('nav.applicationPaths', 'Application Paths') },
        // { to: '/internships', label: 'Internships' },
      ];
  const closeMobileMenu = () => setMobileOpen(false);

  const handleLogout = async () => {
    try {
      await logoutUser(currentUser?.role);
    } catch {
      // Clear the local session even if the API is unavailable.
    } finally {
      clearAllUserData();
      setCurrentUser(null);
      closeMobileMenu();
      navigate('/');
    }
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? 'border-white/20 bg-slate-950/60 shadow-[0_12px_30px_rgba(15,23,42,0.45)] backdrop-blur-xl'
          : 'border-white/10 bg-slate-950/100 shadow-[0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link to={currentUser ? dashboardPath : '/'} className="flex items-center gap-3" onClick={closeMobileMenu} aria-label={currentUser ? 'Dashboard' : 'Nexus SDR home'}>
          {/* <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 shadow-lg shadow-indigo-600/30">
            <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div> */}
          <span className="inline-flex items-center justify-center">
            <img
              src={Logo}
              alt="Nexus SDR logo"
              className="h-11 w-auto max-w-[120px] object-contain rounded-full"
            />
          </span>
        </Link>

        <nav className="hidden items-center gap-2 md:flex" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive || (item.to !== '/' && location.pathname.startsWith(item.to))
                    ? 'bg-indigo-500/15 text-indigo-200 ring-1 ring-indigo-400/50'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {currentUser ? (
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-slate-700 bg-slate-900/80 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-indigo-400 hover:text-white"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              className="rounded-full border border-slate-700 bg-slate-900/80 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-indigo-400 hover:text-white"
            >
              {text('nav.login', 'Login')}
            </Link>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-900/80 text-slate-200 md:hidden"
          onClick={() => setMobileOpen((open) => !open)}
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            {mobileOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-800 bg-slate-950 md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4" aria-label="Mobile navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={closeMobileMenu}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2 text-sm font-medium ${
                    isActive || (item.to !== '/' && location.pathname.startsWith(item.to))
                      ? 'bg-indigo-500/15 text-indigo-200'
                      : 'text-slate-300 hover:bg-slate-900 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}



            {currentUser ? (
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-left text-sm font-medium text-slate-200"
              >
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                onClick={closeMobileMenu}
                className="mt-2 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm font-medium text-slate-200"
              >
                {text('nav.login', 'Login')}
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
