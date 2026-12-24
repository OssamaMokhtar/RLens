import React, { useEffect } from 'react'
import {
  BookOpenText, ChartNoAxesColumn, CircleUserRound, Gauge, Languages, LayoutDashboard,
  ListChecks, LogOut, MessageSquareText, Moon, Search, ShieldAlert, Store, Sun,
} from 'lucide-react'
import { useUI } from '../../ui/useUI'
import { PAGES } from '../../ui/pages'

const ICONS = {
  dashboard: LayoutDashboard, applications: ListChecks, scoring: Gauge, sme: Store,
  risk: ChartNoAxesColumn, fraud: ShieldAlert, copilot: MessageSquareText, regulations: BookOpenText,
}

const GROUPS = [
  { keys: ['dashboard'] },
  { label: ['Lending', 'الإقراض'], keys: ['applications', 'scoring', 'sme'] },
  { label: ['Oversight', 'الرقابة'], keys: ['risk', 'fraud'] },
  { label: ['Reference', 'المراجع'], keys: ['copilot', 'regulations'] },
]

export const Mark = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" className="mark">
    <rect width="28" height="28" rx="6" />
    <path d="M7 19.5h4v-5h4v-4h4V6.8" fill="none" strokeWidth="2.4" strokeLinecap="square" />
  </svg>
)

export function Layout({ page, user, query, onQuery, onLogout, children }) {
  const { t, lang, theme, toggleLang, toggleTheme, go } = useUI()
  // On a phone the menu scrolls sideways, so bring the current page into view.
  useEffect(() => {
    document.querySelector('.nav-item[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [page, lang])
  return (
    <div className="shell">
      <a className="skip" href="#main" onClick={e => { e.preventDefault(); document.getElementById('main').focus() }}>
        {t('Skip to content', 'انتقل إلى المحتوى')}
      </a>
      <aside className="side">
        <div className="brand"><Mark /><span>RLens</span></div>
        <nav aria-label={t('Main', 'الرئيسية')}>
          {GROUPS.map((g, i) => (
            <div key={i} className="nav-group">
              {g.label && <p className="nav-label">{t(...g.label)}</p>}
              {g.keys.map(key => {
                const Icon = ICONS[key]
                return (
                  <button key={key} type="button" className="nav-item" aria-current={page === key ? 'page' : undefined} onClick={() => go(key)}>
                    <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                    {t(...PAGES[key])}
                  </button>
                )
              })}
            </div>
          ))}
        </nav>
      </aside>

      <div className="body">
        <div className="top">
          <form className="search" role="search" onSubmit={e => { e.preventDefault(); go('applications') }}>
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              dir={query ? 'auto' : undefined}
              value={query}
              onChange={e => { onQuery(e.target.value); if (page !== 'applications') go('applications') }}
              placeholder={t('Find an applicant', 'ابحث عن مقدم طلب')}
              aria-label={t('Find an applicant by name, ID or sector', 'ابحث بالاسم أو الرقم أو القطاع')}
            />
          </form>
          <p className="sample-note">{t('Sample data. No trained model.', 'بيانات تجريبية. لا يوجد نموذج مدرَّب.')}</p>
          <div className="top-actions">
            <button type="button" className="btn-quiet" onClick={toggleLang} lang={lang === 'ar' ? 'en' : 'ar'}>
              <Languages size={17} aria-hidden="true" />{lang === 'ar' ? 'English' : 'العربية'}
            </button>
            <button type="button" className="btn-icon" onClick={toggleTheme} aria-label={theme === 'dark' ? t('Use light theme', 'المظهر الفاتح') : t('Use dark theme', 'المظهر الداكن')}>
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <button type="button" className="btn-icon" onClick={() => go('profile')} aria-current={page === 'profile' ? 'page' : undefined} aria-label={`${t('Profile', 'الملف الشخصي')}: ${user.name}`}>
              <CircleUserRound size={20} />
            </button>
            <button type="button" className="btn-icon" onClick={onLogout} aria-label={t('Sign out', 'تسجيل الخروج')}>
              <LogOut size={18} className="flip" />
            </button>
          </div>
        </div>
        <main id="main" tabIndex={-1}>{children}</main>
      </div>
    </div>
  )
}
