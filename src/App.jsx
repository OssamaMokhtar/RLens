import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from './hooks/useAuth'
import { useRTL } from './hooks/useRTL'
import { useTheme } from './hooks/useTheme'
import { Layout, Mark } from './components/Layout/Layout'
import { UIContext, useUI } from './ui/useUI'
import { PAGES } from './ui/pages'
import data from './lib/data'
import { Dashboard } from './pages/Dashboard'
import { Applications } from './pages/Applications'
import { Scoring } from './pages/Scoring'
import { SMELending } from './pages/SME'
import { RiskAnalytics } from './pages/RiskAnalytics'
import { FraudAML } from './pages/FraudAML'
import { CopilotPage } from './pages/CopilotPage'
import { RegulationsRAG } from './pages/RegulationsRAG'
import { Profile } from './pages/Profile'

const VIEWS = {
  dashboard: Dashboard, applications: Applications, scoring: Scoring, sme: SMELending,
  risk: RiskAnalytics, fraud: FraudAML, copilot: CopilotPage, regulations: RegulationsRAG, profile: Profile,
}

// #/scoring/APP-003 — so back, reload and shared links land on the right screen.
function readHash() {
  const [page, id] = window.location.hash.replace(/^#\/?/, '').split('/')
  return { page: Object.hasOwn(VIEWS, page) ? page : 'dashboard', id: id || null }
}

// Without isolation, "50%" after an Arabic word is drawn as "%50".
const isolatePercents = ar => ar.replace(/\d[\d.,]*%/g, '\u2066$&\u2069')

function useRoute() {
  const [route, setRoute] = useState(readHash)
  useEffect(() => {
    const sync = () => setRoute(readHash())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  const go = useCallback((page, id) => {
    window.location.hash = `/${page}${id ? `/${id}` : ''}`
  }, [])
  return [route, go]
}

function SignIn({ login }) {
  const { t, lang, toggleLang } = useUI()
  return (
    <main className="signin">
      <form onSubmit={e => { e.preventDefault(); login() }}>
        <Mark size={40} />
        <h1>{t('Sign in to RLens', 'تسجيل الدخول إلى RLens')}</h1>
        <p>{t('A credit decision prototype for GCC lenders. Everything inside is sample data.', 'نموذج أولي لقرارات الائتمان لجهات الإقراض الخليجية. جميع البيانات تجريبية.')}</p>
        <label htmlFor="email">{t('Email', 'البريد الإلكتروني')}</label>
        <input id="email" type="email" dir="ltr" value="admin@rLens.ai" readOnly autoComplete="off" />
        <label htmlFor="password">{t('Password', 'كلمة المرور')}</label>
        <input id="password" type="password" dir="ltr" value="demo123" readOnly autoComplete="off" />
        <button type="submit" className="btn-primary">{t('Sign in', 'تسجيل الدخول')}</button>
        <p className="fine">{t('The demo account is already filled in.', 'بيانات الحساب التجريبي مُدخلة مسبقاً.')}</p>
      </form>
      <button type="button" className="btn-quiet" onClick={toggleLang} lang={lang === 'ar' ? 'en' : 'ar'}>{lang === 'ar' ? 'English' : 'العربية'}</button>
    </main>
  )
}

export default function App() {
  const { user, login, logout } = useAuth()
  const { lang, toggleLang } = useRTL()
  const { theme, toggleTheme } = useTheme()
  const [{ page, id }, go] = useRoute()
  const [query, setQuery] = useState('')
  const [alerts, setAlerts] = useState(data.fraudAlerts)
  const [sme, setSme] = useState(data.smeApplications)

  const ui = useMemo(
    () => ({ lang, theme, toggleLang, toggleTheme, go, t: (en, ar) => (lang === 'ar' ? isolatePercents(ar) : en) }),
    [lang, theme, toggleLang, toggleTheme, go],
  )

  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = lang === 'ar' ? 'rtl' : 'ltr'
    root.dataset.theme = theme
  }, [lang, theme])

  useEffect(() => {
    document.title = user ? `${PAGES[page][lang === 'ar' ? 1 : 0]} · RLens` : 'RLens'
    window.scrollTo(0, 0)
  }, [page, id, lang, user])

  const View = VIEWS[page]
  return (
    <UIContext.Provider value={ui}>
      {user ? (
        <Layout page={page} user={user} query={query} onQuery={setQuery} onLogout={logout}>
          <View id={id} user={user} query={query} setQuery={setQuery} alerts={alerts} setAlerts={setAlerts} sme={sme} setSme={setSme} onLogout={logout} />
        </Layout>
      ) : (
        <SignIn login={login} />
      )}
    </UIContext.Provider>
  )
}
