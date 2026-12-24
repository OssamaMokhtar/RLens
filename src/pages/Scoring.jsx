import React, { useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react'
import data from '../lib/data'
import { FACTORS, SCORE_MAX, SCORE_MIN, assess, explain, nextGrade } from '../lib/scoring'
import { useUI } from '../ui/useUI'
import { FACTOR_TEXT, SECTORS, monthsAr, pointsAr, signed } from '../ui/text'
import { Money, Num, Outcome, Waterfall } from '../ui/ui'

const apps = data.applications
const pick = a => Object.fromEntries(FACTORS.map(f => [f.key, a[f.key]]))
const show = (key, v) => (key === 'bureauScore' ? String(v) : `${Math.round(v * 100)}%`)

export function Scoring({ id }) {
  const { t, go } = useUI()
  const app = id ? apps.find(a => a.id === id) : apps[0]
  // Never fall back to someone else's file when an ID is wrong.
  if (!app) {
    return (
      <div className="empty">
        <h1>{t('No application has this ID', 'لا يوجد طلب بهذا الرقم')}</h1>
        <button type="button" className="btn" onClick={() => go('applications')}>{t('See all applications', 'عرض كل الطلبات')}</button>
      </div>
    )
  }
  // Remount per applicant so the sliders always start from the real file.
  return <Review key={app.id} app={app} />
}

function Review({ app }) {
  const { t, go } = useUI()
  const [inputs, setInputs] = useState(() => pick(app))
  const actual = assess(app)
  const now = assess(inputs)
  const changed = FACTORS.some(f => inputs[f.key] !== app[f.key])
  const detail = explain(inputs, apps)
  // Order comes from the real file, so rows hold still while a slider moves.
  const order = [...explain(app, apps).rows].sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)).map(r => r.key)
  const top = Math.max(...detail.rows.map(r => Math.abs(r.delta)))
  const lead = detail.rows.find(r => Math.abs(r.delta) === top)
  const tied = detail.rows.filter(r => r.delta === lead.delta)
  const next = nextGrade(now.score)
  const index = apps.indexOf(app)
  const step = d => go('scoring', apps[(index + d + apps.length) % apps.length].id)
  const names = tied.map((r, i) => (i ? t(FACTOR_TEXT[r.key].name[0].toLowerCase(), FACTOR_TEXT[r.key].name[1]) : t(...FACTOR_TEXT[r.key].name)))
  const list = names.length > 1 ? `${names.slice(0, -1).join(t(', ', '، '))} ${t('and', 'و')}${t(' ', '')}${names.at(-1)}` : names[0]
  const many = tied.length > 1
  const reason = lead.delta > 0
    ? t(`${list} ${many ? 'help' : 'helps'} most: ${top} points${many ? ' each' : ''} above the average applicant.`, `الأكثر دعماً للدرجة: ${list}، بزيادة ${pointsAr(top)}${many ? ' لكل منها' : ''} عن المتوسط.`)
    : t(`${list} ${many ? 'hurt' : 'hurts'} most: ${top} points${many ? ' each' : ''} below the average applicant.`, `الأكثر خفضاً للدرجة: ${list}، بنقص ${pointsAr(top)}${many ? ' لكل منها' : ''} عن المتوسط.`)

  return (
    <>
      <header className="case">
        <div className="case-pick">
          <button type="button" className="btn-icon" onClick={() => step(-1)} aria-label={t('Previous applicant', 'مقدم الطلب السابق')}><ChevronLeft size={18} className="flip" /></button>
          <h1>
            <select value={app.id} onChange={e => go('scoring', e.target.value)} aria-label={t('Applicant', 'مقدم الطلب')}>
              {apps.map(a => <option key={a.id} value={a.id}>{t(a.applicantName, a.applicantNameAr)}</option>)}
            </select>
          </h1>
          <button type="button" className="btn-icon" onClick={() => step(1)} aria-label={t('Next applicant', 'مقدم الطلب التالي')}><ChevronRight size={18} className="flip" /></button>
        </div>
        <p className="case-facts">
          <Num>{app.id}</Num><Money value={app.amount} />
          <span>{t(`${app.tenor} months`, monthsAr(app.tenor))}</span><span>{t(app.sector, SECTORS[app.sector])}</span>
        </p>
      </header>

      <section className={`verdict verdict-${now.outcome}`} aria-live="polite">
        <div className="verdict-score">
          <Num className="big">{now.score}</Num>
          <span>{t('Grade', 'الفئة')} <Num className="strong">{now.grade}</Num></span>
        </div>
        <div className="verdict-text">
          <Outcome value={now.outcome} />
          <p>
            {now.outcome === 'stop'
              ? t('The debt service ratio is over the 50% cap. This rule runs before the score, so a strong score cannot override it.', 'تتجاوز نسبة عبء الدين الحد البالغ 50%. تُطبَّق هذه القاعدة قبل الدرجة، ولا يمكن لدرجة مرتفعة أن تلغيها.')
              : top === 0
                ? t('This applicant matches the average sample applicant.', 'يطابق مقدم الطلب متوسط العينة.')
                : reason}
            {' '}
            {next && now.outcome !== 'stop' && t(`${next.needs} more ${next.needs === 1 ? 'point' : 'points'} would reach grade ${next.grade}.`, `للوصول إلى الفئة ${next.grade} يلزم إضافة: ${pointsAr(next.needs)}.`)}
          </p>
          <p className="fine">{t('A suggestion only. The credit officer decides.', 'اقتراح فقط. القرار لمسؤول الائتمان.')}</p>
        </div>
        <div className="scale" aria-hidden="true">
          <span className="scale-bar"><i style={{ insetInlineStart: '45.45%' }} /><i style={{ insetInlineStart: '72.73%' }} />
            {changed && <b className="was" style={{ insetInlineStart: `${((actual.score - SCORE_MIN) / 550) * 100}%` }} />}
            <b style={{ insetInlineStart: `${((now.score - SCORE_MIN) / 550) * 100}%` }} />
          </span>
          <span className="sl-axis scale-ends">{[SCORE_MIN, 550, 700, SCORE_MAX].map(v => <i key={v} style={{ insetInlineStart: `${((v - SCORE_MIN) / 550) * 100}%` }}><Num>{v}</Num></i>)}</span>
        </div>
      </section>

      <div className="split review">
        <section aria-labelledby="why">
          <h2 id="why">{t('What moves this score', 'العوامل المؤثرة في الدرجة')}</h2>
          <Waterfall data={detail} order={order} />
          <p className="fine">{t('An illustrative points rule, not a trained model. Each bar compares this applicant with the average of the ten in the sample.', 'قاعدة نقاط توضيحية وليست نموذجاً مدرَّباً. يقارن كل شريط مقدم الطلب بمتوسط العشرة في العينة.')}</p>
        </section>

        <section aria-labelledby="whatif" className="panel">
          <div className="panel-head">
            <h2 id="whatif">{t('Try a change', 'جرّب تغييراً')}</h2>
            <button type="button" className="btn-quiet" disabled={!changed} onClick={() => setInputs(pick(app))}>
              <RotateCcw size={15} aria-hidden="true" />{t('Reset', 'إعادة ضبط')}
            </button>
          </div>
          <p className="delta">
            {changed
              ? <>{t('Was', 'كانت')} <Num>{actual.score}</Num>{t(', now', '، والآن')} <Num className="strong">{now.score}</Num> <Num className={now.score >= actual.score ? 'up-text' : 'down-text'}>({signed(now.score - actual.score)})</Num></>
              : t('Move a slider to see the score respond.', 'حرّك أي مؤشر لترى أثره في الدرجة.')}
          </p>
          {FACTORS.map(f => (
            <div key={f.key} className="slider">
              <label htmlFor={f.key}>{t(...FACTOR_TEXT[f.key].name)}</label>
              <output htmlFor={f.key}><Num>{show(f.key, inputs[f.key])}</Num></output>
              <input
                id={f.key} type="range" min={f.min} max={f.top} step={f.step} value={inputs[f.key]}
                aria-valuetext={show(f.key, inputs[f.key])} aria-describedby={`${f.key}-hint`}
                style={{ '--fill': `${((inputs[f.key] - f.min) / (f.top - f.min)) * 100}%` }}
                onChange={e => setInputs(s => ({ ...s, [f.key]: Number(e.target.value) }))}
              />
              <span id={`${f.key}-hint`} className="fine">{t(...FACTOR_TEXT[f.key].hint)}</span>
            </div>
          ))}
        </section>
      </div>
    </>
  )
}
