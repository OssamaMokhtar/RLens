import React, { useMemo, useState } from 'react'
import data from '../lib/data'
import { assess } from '../lib/scoring'
import { useUI } from '../ui/useUI'
import { OUTCOMES, SECTORS } from '../ui/text'
import { Money, Num, Outcome, PageHead, SortHeader } from '../ui/ui'

const scored = data.applications.map(a => ({ ...a, ...assess(a) }))

export function Applications({ query, setQuery }) {
  const { t, lang, go } = useUI()
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState({ by: 'score', dir: 'asc' })

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    return scored.filter(a => !q || [a.applicantName, a.applicantNameAr, a.id, a.email, a.sector, SECTORS[a.sector]].some(v => v.toLowerCase().includes(q)))
  }, [query])

  const rows = matches
    .filter(a => filter === 'all' || a.outcome === filter)
    .sort((a, b) => {
      const name = lang === 'ar' ? 'applicantNameAr' : 'applicantName'
      const d = sort.by === 'name' ? a[name].localeCompare(b[name], lang) : a[sort.by] - b[sort.by]
      return sort.dir === 'asc' ? d : -d
    })
  const onSort = by => setSort(s => ({ by, dir: s.by === by && s.dir === 'asc' ? 'desc' : 'asc' }))
  const count = k => (k === 'all' ? matches.length : matches.filter(a => a.outcome === k).length)
  const clear = () => { setQuery(''); setFilter('all') }

  return (
    <>
      <PageHead title={t('Applications', 'الطلبات')} />
      <div className="tabs" role="group" aria-label={t('Filter by suggestion', 'تصفية حسب الاقتراح')}>
        {['all', 'stop', 'decline', 'refer', 'approve'].map(k => (
          <button key={k} type="button" aria-pressed={filter === k} onClick={() => setFilter(k)}>
            {k === 'all' ? t('All', 'الكل') : t(...OUTCOMES[k])} <Num>{count(k)}</Num>
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="empty">
          <p>{t('No applications match.', 'لا توجد طلبات مطابقة.')}</p>
          <button type="button" className="btn" onClick={clear}>{t('Clear search and filter', 'مسح البحث والتصفية')}</button>
        </div>
      ) : (
        <table className="table apps">
          <caption className="sr-only">{t('Applications with score and suggestion', 'الطلبات مع الدرجة والاقتراح')}</caption>
          <thead>
            <tr>
              <SortHeader id="name" sort={sort} onSort={onSort}>{t('Applicant', 'مقدم الطلب')}</SortHeader>
              <th scope="col" className="wide">{t('Sector', 'القطاع')}</th>
              <SortHeader id="amount" sort={sort} onSort={onSort} end>{t('Amount', 'المبلغ')}</SortHeader>
              <SortHeader id="tenor" sort={sort} onSort={onSort} end>{t('Months', 'الأشهر')}</SortHeader>
              <SortHeader id="score" sort={sort} onSort={onSort} end>{t('Score', 'الدرجة')}</SortHeader>
              <th scope="col">{t('Suggestion', 'الاقتراح')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(a => (
              <tr key={a.id} onClick={() => go('scoring', a.id)}>
                <th scope="row">
                  <a href={`#/scoring/${a.id}`} onClick={e => e.stopPropagation()}>{t(a.applicantName, a.applicantNameAr)}</a>
                  <Num className="sub">{a.id}</Num>
                </th>
                <td className="wide">{t(a.sector, SECTORS[a.sector])}</td>
                <td className="end c-amount"><Money value={a.amount} /></td>
                <td className="end c-tenor"><Num>{a.tenor}</Num></td>
                <td className="end c-score"><Num className="strong">{a.score}</Num> <Num className="grade">{a.grade}</Num></td>
                <td className="c-out"><Outcome value={a.outcome} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  )
}
