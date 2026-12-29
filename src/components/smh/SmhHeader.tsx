import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SMH_COPY } from '../../data/smhSiteData';
import type { SmhLang } from '../../utils/smhSite';

interface SmhHeaderProps {
  lang: SmhLang;
  onToggleLang: () => void;
  onOpenChallenge: () => void;
}

const SECTION_IDS = ['hero', 'customer-problem', 'owner-problem', 'solution', 'problem', 'operations', 'work', 'packages', 'process', 'contact'] as const;

export function SmhHeader({ lang, onToggleLang, onOpenChallenge }: SmhHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const t = SMH_COPY[lang];

  const navItems = [
    { href: '#hero', id: 'hero', label: t.nav.home },
    { href: '#problem', id: 'problem', label: lang === 'ar' ? 'رحلة الطلب' : 'Journey' },
    { href: '#operations', id: 'operations', label: lang === 'ar' ? 'نظام التشغيل' : 'Operations' },
    { href: '#work', id: 'work', label: t.nav.work },
    { href: '#packages', id: 'packages', label: t.nav.packages },
    { href: '#contact', id: 'contact', label: t.nav.contact },
  ];

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;

    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (elements.length === 0) return;

    const ratios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        let bestId = '';
        let bestRatio = 0;
        for (const id of SECTION_IDS) {
          const r = ratios.get(id) ?? 0;
          if (r > bestRatio) {
            bestRatio = r;
            bestId = id;
          }
        }
        if (bestId) {
          if (bestId === 'customer-problem' || bestId === 'owner-problem' || bestId === 'solution') {
            setActiveSection('problem');
          } else if (bestId === 'process') {
            setActiveSection('packages');
          } else {
            setActiveSection(bestId);
          }
        }
      },
      {
        rootMargin: '-18% 0px -45% 0px',
        threshold: [0, 0.15, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header className="smh-nav-glass sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-5 lg:gap-8 lg:px-8">
        {/* Zone 1: Untouched official SMH logo mark on Midnight Navy with clear space */}
        <a
          href="#hero"
          className="flex shrink-0 items-center px-1 py-1.5 transition-opacity duration-150 hover:opacity-90 focus-visible:outline-[#DBA434]"
          aria-label="SMH Digital Solutions"
        >
          <img
            src="/assets/smh/logo.png"
            alt={t.brandAlt}
            className="h-9 w-auto object-contain sm:h-10"
            referrerPolicy="no-referrer"
          />
        </a>

        {/* Zone 2: Clean single-line text navigation with active scroll-spy gold underline */}
        <nav
          aria-label={lang === 'ar' ? 'التنقل الرئيسي' : 'Primary navigation'}
          className="hidden items-center gap-3.5 md:flex lg:gap-6"
        >
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'true' : undefined}
                className="smh-nav-link shrink-0 whitespace-nowrap text-[13px] font-medium text-[#D3D3D3] transition-colors duration-150 hover:text-[#FCD978] lg:text-sm"
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Language toggle + 1 primary official gold gradient action */}
        <div className="flex shrink-0 items-center gap-2 lg:gap-2.5">
          <button
            type="button"
            onClick={onToggleLang}
            aria-label={t.langSwitchAria}
            className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-[#D3D3D3]/25 bg-white/5 px-2.5 text-xs font-semibold text-[#D3D3D3] transition-colors duration-150 hover:border-[#FCD978]/70 hover:bg-white/10 hover:text-white lg:px-3"
          >
            {t.langSwitchLabel}
          </button>

          <button
            type="button"
            onClick={onOpenChallenge}
            className="smh-btn-glow smh-btn-primary hidden h-9 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-md px-3 text-[11.5px] font-bold text-[#020D1E] sm:inline-flex lg:px-4 lg:text-xs"
          >
            <span>{t.headerCta}</span>
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? (lang === 'ar' ? 'إغلاق القائمة' : 'Close menu') : lang === 'ar' ? 'فتح القائمة' : 'Open menu'}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#D3D3D3]/25 text-[#D3D3D3] transition-colors hover:border-[#DBA434]/65 hover:text-white md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <div className="border-t border-[#D3D3D3]/14 bg-[#020D1E]/96 px-4 py-4 backdrop-blur-md md:hidden">
          <nav className="flex flex-col gap-1" aria-label={lang === 'ar' ? 'قائمة الجوال' : 'Mobile menu'}>
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-md px-3 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#081C40] text-[#FCD978]'
                      : 'text-[#D3D3D3] hover:bg-[#081C40] hover:text-[#FCD978]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenChallenge();
              }}
              className="smh-btn-glow smh-btn-primary mt-2 flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-md px-4 text-sm font-bold text-[#020D1E]"
            >
              <span>{t.headerCta}</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
