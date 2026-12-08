import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, X } from 'lucide-react';
import { PRIMARY_NAV_GROUPS } from '../../config/navigation';
import { useAuth } from '../../context/AuthContext';
import { BrandMark, ButtonLink } from '../ui/DesignSystem';

export function PublicHeader() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, effectiveRole, logout, getDefaultPortalPath } = useAuth();

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpandedId, setMobileExpandedId] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);

  // Close menus on route change
  useEffect(() => {
    setOpenMenuId(null);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  // Close desktop dropdown on outside click or Escape
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenuId(null);
      }
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpenMenuId(null);
        setMobileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const isGroupActive = (groupId: string, to?: string) => {
    if (to === '/') return location.pathname === '/';
    if (to) return location.pathname === to;
    if (groupId === 'find-jobs') return location.pathname.startsWith('/jobs');
    if (groupId === 'destinations') return location.pathname.startsWith('/countries');
    if (groupId === 'services') {
      return (
        location.pathname.startsWith('/services') ||
        location.pathname === '/work-permit' ||
        location.pathname === '/employers'
      );
    }
    if (groupId === 'about-us') {
      return ['/about', '/partners', '/success-stories'].includes(location.pathname);
    }
    if (groupId === 'resources') {
      return location.pathname.startsWith('/resources') || location.pathname === '/faq';
    }
    return false;
  };

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#DCE3EC]"
    >
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          aria-label="CareerBridge International Home"
          className="focus-visible:outline-2 focus-visible:outline-[#2563EB] rounded-[4px] shrink-0"
        >
          <BrandMark compact />
        </Link>

        {/* Zone 2: Exactly 7 Primary Navigation Menu Groups (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden xl:flex items-center gap-5 text-[13px] font-medium text-[#3B4E64]"
        >
          {PRIMARY_NAV_GROUPS.map((group) => {
            const active = isGroupActive(group.id, group.to);
            if (!group.children) {
              return (
                <Link
                  key={group.id}
                  to={group.to || '/'}
                  className={`py-2 whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 ${
                    active
                      ? 'text-[#10243A] border-[#2563EB]'
                      : 'border-transparent hover:text-[#10243A] hover:border-[#C5D0DE]'
                  }`}
                >
                  {group.label}
                </Link>
              );
            }

            const isOpen = openMenuId === group.id;
            return (
              <div
                key={group.id}
                className="relative"
                onMouseEnter={() => setOpenMenuId(group.id)}
                onMouseLeave={() => setOpenMenuId((cur) => (cur === group.id ? null : cur))}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-haspopup="true"
                  onClick={() => setOpenMenuId((cur) => (cur === group.id ? null : group.id))}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown') {
                      e.preventDefault();
                      setOpenMenuId(group.id);
                    }
                  }}
                  className={`inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 border-b-2 transition-colors duration-150 cursor-pointer ${
                    active || isOpen
                      ? 'text-[#10243A] border-[#2563EB]'
                      : 'border-transparent hover:text-[#10243A] hover:border-[#C5D0DE]'
                  }`}
                >
                  {group.label}
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-150 ${
                      isOpen ? 'rotate-180 text-[#2563EB]' : 'text-[#5C6F85]'
                    }`}
                    aria-hidden="true"
                  />
                </button>

                {isOpen && (
                  <div className="absolute left-0 top-full pt-1.5 z-50">
                    <div
                      className={`bg-white border border-[#DCE3EC] shadow-lg py-2 ${
                        group.columns === 2
                          ? 'w-[400px] grid grid-cols-2 px-2'
                          : 'w-[280px] px-1.5'
                      }`}
                      role="menu"
                    >
                      {group.children.map((item) => (
                        <Link
                          key={item.to + item.label}
                          to={item.to}
                          role="menuitem"
                          onClick={() => setOpenMenuId(null)}
                          className="block px-3 py-2.5 rounded-[3px] hover:bg-[#F5F7FA] transition-colors group"
                        >
                          <span className="block text-[13px] font-medium text-[#10243A] group-hover:text-[#2563EB] whitespace-nowrap">
                            {item.label}
                          </span>
                          {item.description && (
                            <span className="block text-[11px] text-[#5C6F85] mt-0.5 leading-snug">
                              {item.description}
                            </span>
                          )}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Zone 3: Right Actions */}
        <div className="hidden xl:flex items-center gap-4 shrink-0 text-[13px]">
          <Link
            to="/contact"
            className="text-[#3B4E64] hover:text-[#10243A] font-medium whitespace-nowrap shrink-0 transition-colors"
          >
            Contact
          </Link>
          <span aria-hidden="true" className="h-4 w-px bg-[#DCE3EC]" />
          {user ? (
            <>
              <Link
                to={getDefaultPortalPath(effectiveRole)}
                className="text-[#10243A] hover:text-[#2563EB] font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                Portal
              </Link>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                className="text-[#5C6F85] hover:text-[#10243A] font-medium whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-[#3B4E64] hover:text-[#10243A] font-medium whitespace-nowrap shrink-0 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-[#10243A] hover:text-[#2563EB] font-semibold whitespace-nowrap shrink-0 transition-colors"
              >
                Register
              </Link>
            </>
          )}
          <ButtonLink to="/consultation" variant="primary" size="sm">
            Book Consultation
          </ButtonLink>
        </div>

        {/* Mobile Menu Trigger */}
        <div className="flex xl:hidden items-center gap-2.5 shrink-0">
          <ButtonLink to="/consultation" variant="primary" size="sm" className="hidden sm:inline-flex">
            Book Consultation
          </ButtonLink>
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center w-11 h-11 text-[#10243A] border border-[#DCE3EC] rounded-[4px] hover:bg-[#F5F7FA] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Expandable Drawer */}
      {mobileOpen && (
        <div className="xl:hidden border-t border-[#DCE3EC] bg-white max-h-[calc(100vh-4rem)] overflow-y-auto">
          <nav aria-label="Mobile navigation" className="px-4 py-4 divide-y divide-[#EEF2F6]">
            {PRIMARY_NAV_GROUPS.map((group) => {
              if (!group.children) {
                return (
                  <Link
                    key={group.id}
                    to={group.to || '/'}
                    className="block py-3.5 text-sm font-semibold text-[#10243A]"
                  >
                    {group.label}
                  </Link>
                );
              }
              const expanded = mobileExpandedId === group.id;
              return (
                <div key={group.id} className="py-1">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setMobileExpandedId(expanded ? null : group.id)}
                    className="w-full flex items-center justify-between py-3 text-sm font-semibold text-[#10243A] cursor-pointer"
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#5C6F85] transition-transform ${expanded ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {expanded && (
                    <div className="pb-3 pl-3 space-y-1">
                      {group.children.map((item) => (
                        <Link
                          key={item.to + item.label}
                          to={item.to}
                          className="block py-2 text-sm text-[#3B4E64] hover:text-[#2563EB]"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-4 mt-2 space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <ButtonLink to="/contact" variant="outline" size="md" className="w-full">
                  Contact
                </ButtonLink>
                {user ? (
                  <ButtonLink
                    to={getDefaultPortalPath(effectiveRole)}
                    variant="navy"
                    size="md"
                    className="w-full"
                  >
                    Open Portal
                  </ButtonLink>
                ) : (
                  <ButtonLink to="/login" variant="outline" size="md" className="w-full">
                    Login
                  </ButtonLink>
                )}
              </div>
              {!user && (
                <ButtonLink to="/register" variant="navy" size="md" className="w-full">
                  Create Account
                </ButtonLink>
              )}
              <ButtonLink to="/consultation" variant="primary" size="md" className="w-full">
                Book Consultation
              </ButtonLink>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
