import React from 'react'
import { ArrowDown, ArrowUp, Ban, CircleCheck, CircleX, UserRoundSearch } from 'lucide-react'
import { useUI } from './useUI'
import { FACTOR_TEXT, OUTCOMES, RATINGS, signed } from './text'

const OUTCOME_ICONS = { approve: CircleCheck, refer: UserRoundSearch, decline: CircleX, stop: Ban }

export function Outcome({ value }) {
  const { t } = useUI()
  const Icon = OUTCOME_ICONS[value]
  return (
    <span className={`tag tag-${value}`}>
      <Icon size={14} aria-hidden="true" />
      {t(...OUTCOMES[value])}
    </span>
  )
}

export function Rating({ value }) {
  const { t } = useUI()
  const level = { low: 1, medium: 2, high: 3 }[value]
  return (
    <span className={`rating rating-${value}`}>
      <span className="rating-pips" aria-hidden="true">
        {[1, 2, 3].map(n => <i key={n} className={n <= level ? 'on' : ''} />)}
      </span>
      {t(...RATINGS[value])}
    </span>
  )
}

// Numbers, codes and emails keep left-to-right order inside Arabic text.
export const Num = ({ children, className }) => <bdi dir="ltr" className={`num ${className || ''}`}>{children}</bdi>

export function Money({ value }) {
  const { t } = useUI()
  return <span className="money"><Num>{value.toLocaleString('en-US')}</Num> {t('AED', 'درهم')}</span>
}

export function PageHead({ title, children }) {
  return (
    <header className="page-head">
      <h1>{title}</h1>
      {children}
    </header>
  )
}

export function ShareBars({ rows, label }) {
  const top = Math.max(...rows.map(r => r.exposure))
  return (
    <ul className="share-bars" aria-label={label}>
      {rows.map(r => (
        <li key={r.name}>
          <span className="share-name">{r.name}</span>
          <span className="share-track" aria-hidden="true">
            <span style={{ inlineSize: `${(r.exposure / top) * 100}%` }} />
          </span>
          <Num className="share-value">{r.exposure}%</Num>
          <Rating value={r.rating} />
        </li>
      ))}
    </ul>
  )
}

export function SortHeader({ id, sort, onSort, children, end }) {
  const active = sort.by === id
  const Icon = sort.dir === 'asc' ? ArrowUp : ArrowDown
  return (
    <th scope="col" className={end ? 'end' : ''} aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button type="button" className="sort" onClick={() => onSort(id)}>
        {children}
        <Icon size={13} aria-hidden="true" className={active ? '' : 'sort-idle'} />
      </button>
    </th>
  )
}

// Contributions run from the average applicant to this applicant's score.
export function Waterfall({ data, order }) {
  const { t } = useUI()
  const rows = order.map(key => data.rows.find(r => r.key === key))
  const steps = rows.reduce((done, r) => {
    const from = done.length ? done[done.length - 1].to : data.baseline
    return [...done, { ...r, from, to: from + r.delta }]
  }, [])
  const all = [data.baseline, ...steps.map(s => s.to)]
  const pad = 12
  const lo = Math.min(...all) - pad
  const span = Math.max(...all) + pad - lo
  const pos = v => `${((v - lo) / span) * 100}%`

  return (
    <ol className="waterfall">
      <li className="wf-row wf-end">
        <span>{t('Average sample applicant', 'متوسط مقدمي الطلبات في العينة')}</span>
        <span className="wf-track" aria-hidden="true"><i className="wf-link" style={{ insetInlineStart: pos(data.baseline) }} /></span>
        <Num>{data.baseline}</Num>
      </li>
      {steps.map(s => (
        <li key={s.key} className="wf-row">
          <span>{t(...FACTOR_TEXT[s.key].name)}</span>
          <span className="wf-track" aria-hidden="true">
            <b
              className={s.delta >= 0 ? 'up' : 'down'}
              style={{ insetInlineStart: pos(Math.min(s.from, s.to)), inlineSize: `${(Math.abs(s.delta) / span) * 100}%` }}
            />
            <i className="wf-link" style={{ insetInlineStart: pos(s.to) }} />
          </span>
          <Num className={s.delta > 0 ? 'up-text' : s.delta < 0 ? 'down-text' : ''}>{signed(s.delta)}</Num>
        </li>
      ))}
      <li className="wf-row wf-end">
        <span>{t('Score', 'الدرجة')}</span>
        <span className="wf-track" aria-hidden="true"><i className="wf-final" style={{ insetInlineStart: pos(data.score) }} /></span>
        <Num>{data.score}</Num>
      </li>
    </ol>
  )
}
