import React from 'react'
import { useUI } from '../ui/useUI'
import { Num, PageHead } from '../ui/ui'

function Choice({ label, value, options, onChange }) {
  return (
    <fieldset className="choice">
      <legend>{label}</legend>
      <div className="tabs">
        {options.map(([k, text]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => value !== k && onChange()}>{text}</button>)}
      </div>
    </fieldset>
  )
}

export function Profile({ user, onLogout }) {
  const { t, lang, theme, toggleLang, toggleTheme } = useUI()
  return (
    <>
      <PageHead title={t('Profile', 'الملف الشخصي')} />
      <dl className="details profile">
        <div><dt>{t('Name', 'الاسم')}</dt><dd>{user.name}</dd></div>
        <div><dt>{t('Email', 'البريد الإلكتروني')}</dt><dd><Num>{user.email}</Num></dd></div>
        <div><dt>{t('Role', 'الدور')}</dt><dd>{t('Admin', 'مسؤول النظام')}</dd></div>
      </dl>
      <Choice label={t('Language', 'اللغة')} value={lang} onChange={toggleLang} options={[['en', 'English'], ['ar', 'العربية']]} />
      <Choice label={t('Theme', 'المظهر')} value={theme} onChange={toggleTheme} options={[['light', t('Light', 'فاتح')], ['dark', t('Dark', 'داكن')]]} />
      <button type="button" className="btn" onClick={onLogout}>{t('Sign out', 'تسجيل الخروج')}</button>
    </>
  )
}
