import React, { useState } from 'react'
import data from '../lib/data'
import { useUI } from '../ui/useUI'
import { ALERT_RISK, ALERT_STATUS, STAFF } from '../ui/text'
import { Money, Num, PageHead } from '../ui/ui'

const RANK = { CRITICAL: 0, HIGH: 1, MEDIUM: 2 }
const ME = 'You'

export function FraudAML({ alerts, setAlerts }) {
  const { t, lang, go } = useUI()
  const [filter, setFilter] = useState('all')
  const sorted = [...alerts].sort((a, b) => RANK[a.riskLevel] - RANK[b.riskLevel])
  const [openId, setOpenId] = useState(sorted[0].id)
  const rows = sorted.filter(a => filter === 'all' || a.status === filter)
  const open = alerts.find(a => a.id === openId)
  const person = name => (name === ME ? t('You', 'أنت') : name === 'Unassigned' ? t('Unassigned', 'غير مُسند') : t(name, STAFF[name] || name))
  const nameOf = a => (lang === 'ar' && data.applications.find(p => p.applicantName === a.applicantName)?.applicantNameAr) || a.applicantName
  const update = patch => setAlerts(list => list.map(a => (a.id === openId ? { ...a, ...patch } : a)))
  const linked = data.applications.find(p => p.applicantName === open.applicantName)
  const closed = open.status === 'RESOLVED'

  return (
    <>
      <PageHead title={t('Fraud and AML', 'الاحتيال وغسل الأموال')} />
      <div className="tabs" role="group" aria-label={t('Filter by status', 'تصفية حسب الحالة')}>
        {['all', ...Object.keys(ALERT_STATUS)].map(k => (
          <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>
            {k === 'all' ? t('All', 'الكل') : t(...ALERT_STATUS[k])} <Num>{k === 'all' ? alerts.length : alerts.filter(a => a.status === k).length}</Num>
          </button>
        ))}
      </div>

      <div className="split master">
        <ul className="picklist" aria-label={t('Alerts, most serious first', 'التنبيهات، الأخطر أولاً')}>
          {rows.length === 0 && <li className="empty"><p>{t('No alerts with this status.', 'لا توجد تنبيهات بهذه الحالة.')}</p></li>}
          {rows.map(a => (
            <li key={a.id}>
              <button type="button" aria-pressed={a.id === openId} onClick={() => setOpenId(a.id)}>
                <span className={`sev sev-${a.riskLevel.toLowerCase()}`}>{t(...ALERT_RISK[a.riskLevel])}</span>
                <strong>{nameOf(a)}</strong>
                <span>{t(...ALERT_STATUS[a.status])} · {person(a.assignee)}</span>
                <span className="pick-id"><Num>{a.id}</Num></span>
              </button>
            </li>
          ))}
        </ul>

        <section className="panel" aria-labelledby="al-t">
          <div className="panel-head">
            <h2 id="al-t">{nameOf(open)}</h2>
            <Num className="sub">{open.id}</Num>
          </div>
          <dl className="details">
            <div><dt>{t('Severity', 'الخطورة')}</dt><dd><span className={`sev sev-${open.riskLevel.toLowerCase()}`}>{t(...ALERT_RISK[open.riskLevel])}</span></dd></div>
            <div><dt>{t('Status', 'الحالة')}</dt><dd aria-live="polite">{t(...ALERT_STATUS[open.status])}</dd></div>
            <div><dt>{t('Handled by', 'المسؤول')}</dt><dd>{person(open.assignee)}</dd></div>
            <div><dt>{t('Amount at risk', 'المبلغ المعرض للخطر')}</dt><dd><Money value={open.amount} /></dd></div>
            <div><dt>{t('Why it was flagged', 'سبب التنبيه')}</dt><dd>
              {open.similarityFlags.map(f => {
                const code = f.split(' ').pop()
                return <span key={f} className="flag">{f.startsWith('Linked') ? t('Linked to', 'مرتبط بـ') : t('Similar to', 'مشابه لـ')} <Num>{code}</Num></span>
              })}
            </dd></div>
            {linked && <div><dt>{t('Loan file', 'ملف القرض')}</dt><dd><a href={`#/scoring/${linked.id}`} onClick={e => { e.preventDefault(); go('scoring', linked.id) }}>{t('Open', 'فتح')} <Num>{linked.id}</Num></a></dd></div>}
          </dl>
          <div className="field">
            <label htmlFor="notes">{t('Investigation notes', 'ملاحظات التحقيق')}</label>
            <textarea id="notes" dir="auto" rows={3} value={open.notes || ''} onChange={e => update({ notes: e.target.value })} />
          </div>
          <div className="actions">
            {closed
              ? <button type="button" className="btn" onClick={() => update({ status: 'INVESTIGATING' })}>{t('Reopen', 'إعادة فتح')}</button>
              : <>
                  <button type="button" className="btn-primary" disabled={open.assignee === ME} onClick={() => update({ assignee: ME, status: open.status === 'NEW' ? 'ASSIGNED' : open.status })}>{open.assignee === ME ? t('Assigned to you', 'مُسند إليك') : t('Assign to me', 'إسناد إليّ')}</button>
                  <button type="button" className="btn" disabled={open.status === 'ESCALATED'} onClick={() => update({ status: 'ESCALATED' })}>{t('Escalate', 'تصعيد')}</button>
                  <button type="button" className="btn" disabled={!open.notes?.trim()} onClick={() => update({ status: 'RESOLVED' })}>{t('Resolve', 'إغلاق')}</button>
                </>}
          </div>
          {!closed && !open.notes?.trim() && <p className="fine">{t('Add a note to resolve this alert.', 'أضف ملاحظة لتتمكن من إغلاق التنبيه.')}</p>}
        </section>
      </div>
    </>
  )
}
