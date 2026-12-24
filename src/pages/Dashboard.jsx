import React from 'react'
import { ChevronRight } from 'lucide-react'
import data from '../lib/data'
import { SCORE_MAX, SCORE_MIN, assess, explain } from '../lib/scoring'
import { useUI } from '../ui/useUI'
import { FACTOR_TEXT, SECTORS } from '../ui/text'
import { Money, Num, Outcome, PageHead, ShareBars } from '../ui/ui'

const scored = data.applications.map(a => ({
  ...a,
  ...assess(a),
  weakest: explain(a, data.applications).rows.reduce((x, y) => (y.delta < x.delta ? y : x)).key,
})).sort((a, b) => a.score - b.score)
const URGENCY = { stop: 0, decline: 1, refer: 2 }
// A label just below a cut-off goes before its dot, so it never crosses into the next band.
const nearCut = s => [550, 700, 850].some(cut => cut > s && cut - s < 62)
const at = v => `${((v - SCORE_MIN) / (SCORE_MAX - SCORE_MIN)) * 100}%`

function ScoreLine() {
  const { t, go } = useUI()
  const bands = [
    { from: 300, to: 550, label: t('Suggest decline', 'اقتراح بالرفض') },
    { from: 550, to: 700, label: t('Needs review', 'يحتاج إلى مراجعة') },
    { from: 700, to: 850, label: t('Suggest approve', 'اقتراح بالموافقة') },
  ]
  return (
    <div className="scoreline">
      {bands.map(b => (
        <div key={b.from} className="sl-band" style={{ insetInlineStart: at(b.from), inlineSize: `${((b.to - b.from) / 550) * 100}%` }}>
          <span>{b.label}</span>
        </div>
      ))}
      <ul>
        {scored.map((a, i) => (
          <li key={a.id} className={`sl-lane-${i % 4} ${nearCut(a.score) ? 'sl-before' : ''}`} style={{ insetInlineStart: at(a.score) }}>
            <button type="button" className={`sl-dot dot-${a.outcome}`} onClick={() => go('scoring', a.id)}
              aria-label={`${t(a.applicantName, a.applicantNameAr)}, ${a.score}`}>
              <span className="sl-name">{t(a.applicantName.split(' ')[0], a.applicantNameAr.split(' ')[0])}</span>
              <Num>{a.score}</Num>
            </button>
          </li>
        ))}
      </ul>
      <div className="sl-axis" aria-hidden="true">
        {[300, 550, 700, 850].map(v => <i key={v} style={{ insetInlineStart: at(v) }}><Num>{v}</Num></i>)}
      </div>
    </div>
  )
}

export function Dashboard() {
  const { t, go } = useUI()
  const attention = scored.filter(a => a.outcome in URGENCY).sort((a, b) => URGENCY[a.outcome] - URGENCY[b.outcome] || a.score - b.score)
  const why = a => {
    if (a.outcome === 'stop') return t('Debt ratio is over the 50% cap', 'نسبة عبء الدين تتجاوز الحد 50%')
    const [en, ar] = FACTOR_TEXT[a.weakest].name
    return t(`Weakest on ${en.toLowerCase()}`, `الأضعف في: ${ar}`)
  }

  return (
    <>
      <PageHead title={t(`${attention.length} of ${scored.length} applications need a closer look`, `${attention.length} من ${scored.length} طلبات تحتاج إلى مراجعة أدق`)} />

      <section aria-labelledby="sl-title">
        <h2 id="sl-title">{t('Where your queue sits', 'توزيع الطلبات حسب الدرجة')}</h2>
        <ScoreLine />
      </section>

      <div className="split">
        <section aria-labelledby="att-title">
          <h2 id="att-title">{t('Start here', 'ابدأ من هنا')}</h2>
          <ul className="todo">
            {attention.map(a => (
              <li key={a.id}>
                <button type="button" onClick={() => go('scoring', a.id)}>
                  <span className="todo-who">
                    <strong>{t(a.applicantName, a.applicantNameAr)}</strong>
                    <span>{why(a)}</span>
                  </span>
                  <span className="todo-money"><Money value={a.amount} /></span>
                  <Outcome value={a.outcome} />
                  <ChevronRight size={16} aria-hidden="true" className="flip chev" />
                </button>
              </li>
            ))}
          </ul>
        </section>

        <div>
          <section aria-labelledby="pf-title">
            <h2 id="pf-title">{t('Whole portfolio', 'المحفظة بالكامل')}</h2>
            <dl className="facts">
              <div><dt>{t('Applications', 'الطلبات')}</dt><dd><Num>{data.kpis.applications}</Num></dd></div>
              <div><dt>{t('Average score', 'متوسط الدرجة')}</dt><dd><Num>{data.kpis.averageScore}</Num></dd></div>
              <div><dt>{t('Approved today', 'تمت الموافقة اليوم')}</dt><dd><Num>{data.kpis.approvedToday}</Num></dd></div>
              <div><dt>{t('Rejected, 7 days', 'مرفوضة خلال 7 أيام')}</dt><dd><Num>{data.kpis.rejectedWeek}</Num></dd></div>
            </dl>
          </section>
          <section aria-labelledby="ac-title">
            <h2 id="ac-title">{t('Recent activity', 'النشاط الأخير')}</h2>
            <ul className="log">
              {data.activity.map((e, i) => {
                const app = scored.find(a => a.id === e.id)
                return (
                  <li key={i}>
                    <span>
                      {e.kind === 'scored' && <>{t('Scored', 'تقييم')} {t(app.applicantName, app.applicantNameAr)}: <Num>{app.score}</Num></>}
                      {e.kind === 'escalated' && <>{t('Omar Fahad took over alert', 'تولى عمر فهد التنبيه')} <Num>{e.id}</Num></>}
                      {e.kind === 'report' && t('Monthly report generated', 'تم إنشاء التقرير الشهري')}
                    </span>
                    <time>{t(e.en, e.ar)}</time>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      </div>

      <section aria-labelledby="se-title">
        <h2 id="se-title">{t('Retail and construction hold 63% of the portfolio', 'التجزئة والبناء يشكلان 63% من المحفظة')}</h2>
        <ShareBars label={t('Portfolio share by sector', 'حصة المحفظة حسب القطاع')} rows={data.sectorExposure.map(s => ({ ...s, name: t(s.sector, SECTORS[s.sector]) }))} />
      </section>
    </>
  )
}
