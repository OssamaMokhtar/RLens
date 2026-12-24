import React from 'react'
import data from '../lib/data'
import { useUI } from '../ui/useUI'
import { SECTORS } from '../ui/text'
import { Num, PageHead, Rating, ShareBars } from '../ui/ui'

const MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
}
const BUCKETS = [
  { max: 12, en: 'Up to 12 months', ar: 'حتى 12 شهراً' },
  { max: 24, en: '13 to 24 months', ar: '13 إلى 24 شهراً' },
  { max: 36, en: '25 to 36 months', ar: '25 إلى 36 شهراً' },
]
const RISK_FACTS = {
  low: [['A', 'A'], ['Strong', 'قوية'], ['Positive', 'إيجابية'], '+0.2%'],
  medium: [['B+', 'B+'], ['Moderate', 'متوسطة'], ['Neutral', 'محايدة'], '+1.1%'],
  high: [['C', 'C'], ['Weak', 'ضعيفة'], ['Negative', 'سلبية'], '+2.8%'],
}

function ArrearsPlot({ width, className, showMonth }) {
  const { t, lang } = useUI()
  const d = data.delinquency
  const H = 250, base = H - 34, top = 28
  const x = i => 38 + (i * (width - 68)) / 11
  const y = v => base - (v / 10) * (base - top)
  return (
    <svg className={className} viewBox={`0 0 ${width} ${H}`} role="img" aria-label={t('Arrears rate by month, from 3.2% in January to 9.2% in December, with small dips in between', 'معدل التعثر الشهري من 3.2% في يناير إلى 9.2% في ديسمبر مع انخفاضات طفيفة')}>
      {[0, 5, 10].map(v => (
        <g key={v}><line x1="38" x2={width - 30} y1={y(v)} y2={y(v)} className="grid" /><text x="30" y={y(v) + 4} textAnchor="end">{v}%</text></g>
      ))}
      <polyline points={d.map((v, i) => `${x(i)},${y(v)}`).join(' ')} className="trend" />
      {[0, 11].map(i => (
        <g key={i}><circle cx={x(i)} cy={y(d[i])} r="4.5" className="end-dot" /><text x={x(i)} y={y(d[i]) + (i ? -13 : 25)} textAnchor={i ? 'middle' : 'start'} className="end-label">{d[i]}%</text></g>
      ))}
      {MONTHS[lang].map((m, i) => showMonth(i) && <text key={m} x={x(i)} y={H - 10} textAnchor="middle">{m}</text>)}
    </svg>
  )
}

function Arrears() {
  return (
    // Time runs left to right in both languages.
    <div className="arrears" dir="ltr">
      <ArrearsPlot width={760} className="plot-wide" showMonth={() => true} />
      <ArrearsPlot width={330} className="plot-narrow" showMonth={i => i === 11 || (i % 3 === 0 && i < 11)} />
    </div>
  )
}

export function RiskAnalytics() {
  const { t } = useUI()
  const sectors = data.sectorExposure.map(s => s.sector)
  const sum = (sector, i) => data.applications
    .filter(a => a.sector === sector && a.tenor <= BUCKETS[i].max && a.tenor > (BUCKETS[i - 1]?.max || 0))
    .reduce((s, a) => s + a.amount, 0)
  const cells = sectors.map(s => BUCKETS.map((_, i) => sum(s, i)))
  const peak = Math.max(...cells.flat())

  return (
    <>
      <PageHead title={t('Risk analytics', 'تحليل المخاطر')} />

      <section aria-labelledby="ar-t">
        <h2 id="ar-t">{t('Arrears nearly tripled this year, from 3.2% to 9.2%', 'تضاعف معدل التعثر نحو ثلاث مرات هذا العام، من 3.2% إلى 9.2%')}</h2>
        <Arrears />
      </section>

      <dl className="facts facts-row">
        <div><dt>{t('Portfolio risk score', 'درجة مخاطر المحفظة')}</dt><dd><Num>647</Num></dd></div>
        <div><dt>{t('High-risk exposure', 'التعرض عالي المخاطر')}</dt><dd><Num>23.4%</Num></dd></div>
        <div><dt>{t('Probable loss', 'الخسارة المحتملة')}</dt><dd><Num>12.8M</Num> <small>{t('AED', 'درهم')}</small></dd></div>
        <div><dt>{t('Concentration risk', 'مخاطر التركز')}</dt><dd><Num>14.2%</Num></dd></div>
      </dl>

      <div className="split even">
        <section aria-labelledby="s-t">
          <h2 id="s-t">{t('Share by sector', 'الحصة حسب القطاع')}</h2>
          <ShareBars label={t('Share by sector', 'الحصة حسب القطاع')} rows={data.sectorExposure.map(s => ({ ...s, name: t(s.sector, SECTORS[s.sector]) }))} />
        </section>
        <section aria-labelledby="t-t">
          <h2 id="t-t">{t('Share by loan length', 'الحصة حسب مدة القرض')}</h2>
          <ShareBars label={t('Share by loan length', 'الحصة حسب مدة القرض')} rows={data.tenorExposure.map(s => ({ ...s, name: t(s.en, s.ar) }))} />
        </section>
      </div>

      <section aria-labelledby="h-t">
        <h2 id="h-t">{t('Where the current queue is asking for money', 'توزيع المبالغ المطلوبة في القائمة الحالية')}</h2>
        <table className="table heat">
          <caption>{t('Requested amount in thousand AED, from the ten sample applications', 'المبلغ المطلوب بآلاف الدراهم من الطلبات العشرة في العينة')}</caption>
          <thead><tr><td />{BUCKETS.map(b => <th key={b.max} scope="col">{t(b.en, b.ar)}</th>)}</tr></thead>
          <tbody>
            {sectors.map((s, r) => (
              <tr key={s}>
                <th scope="row">{t(s, SECTORS[s])}</th>
                {cells[r].map((v, i) => (
                  <td key={i} className={v ? '' : 'zero'} style={{ '--heat': `${Math.round((v / peak) * 46)}%` }}><Num>{v ? v / 1000 : '0'}</Num></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="c-t">
        <h2 id="c-t">{t('Country risk', 'مخاطر الدول')}</h2>
        <table className="table countries">
          <caption>{t('Invented ratings, for layout only', 'تصنيفات افتراضية لأغراض العرض فقط')}</caption>
          <thead><tr>
            <th scope="col">{t('Country', 'الدولة')}</th><th scope="col">{t('Risk', 'المخاطر')}</th>
            <th scope="col" className="wide">{t('Stability', 'الاستقرار')}</th><th scope="col" className="wide">{t('Regulation', 'التنظيم')}</th>
            <th scope="col" className="wide">{t('Outlook', 'التوقعات')}</th><th scope="col" className="end">{t('Trend', 'الاتجاه')}</th>
          </tr></thead>
          <tbody>
            {data.countries.map(c => {
              const [stability, regulation, outlook, trend] = RISK_FACTS[c.risk]
              return (
                <tr key={c.en}>
                  <th scope="row">{t(c.en, c.ar)}</th><td><Rating value={c.risk} /></td>
                  <td className="wide"><Num>{t(...stability)}</Num></td><td className="wide">{t(...regulation)}</td>
                  <td className="wide">{t(...outlook)}</td><td className="end"><Num>{trend}</Num></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>
    </>
  )
}
