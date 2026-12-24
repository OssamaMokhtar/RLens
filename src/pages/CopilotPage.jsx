import React, { useEffect, useRef, useState } from 'react'
import { SendHorizontal } from 'lucide-react'
import data from '../lib/data'
import { assess } from '../lib/scoring'
import { useUI } from '../ui/useUI'
import { Num, PageHead } from '../ui/ui'

const scored = data.applications.map(a => ({ ...a, ...assess(a) }))
const n = k => scored.filter(a => a.outcome === k).length
const low = scored.reduce((a, b) => (b.score < a.score ? b : a))
const total = scored.reduce((s, a) => s + a.amount, 0).toLocaleString('en-US')

// Fixed replies filled from the sample data. No language model is involved.
const COMMANDS = [
  { cmd: '/riskSummary', label: ['Summarise my queue', 'لخّص قائمتي'],
    reply: [`Ten applications: ${n('approve')} suggested for approval, ${n('refer')} need review, ${n('decline')} suggested for decline and ${n('stop')} stopped by policy.`, `عشرة طلبات: ${n('approve')} مقترحة للموافقة، و${n('refer')} تحتاج إلى مراجعة، و${n('decline')} مقترح للرفض، و${n('stop')} موقوف بموجب السياسة.`] },
  { cmd: '/riskProfile', label: ['Who is the weakest applicant?', 'من صاحب أدنى درجة؟'],
    reply: [`${low.applicantName}, at ${low.score}. The debt service ratio is ${Math.round(low.dsr * 100)}%, over the 50% cap.`, `${low.applicantNameAr} بدرجة ${low.score}. نسبة عبء الدين ${Math.round(low.dsr * 100)}%، أي أعلى من الحد 50%.`] },
  { cmd: '/portfolioAnalysis', label: ['Where is exposure concentrated?', 'أين يتركز التعرض؟'],
    reply: ['Retail holds 35% of the portfolio and construction 28%. Construction is rated high risk.', 'تشكل التجزئة 35% من المحفظة والبناء 28%. قطاع البناء مصنف عالي المخاطر.'] },
  { cmd: '/loanScenario', label: ['How much is being requested?', 'كم إجمالي المبالغ المطلوبة؟'],
    reply: [`The ten applications ask for ${total} AED in total. To test a change on one file, open Credit scoring.`, `يبلغ إجمالي الطلبات العشرة ${total} درهم. لاختبار تغيير في ملف، افتح تقييم الائتمان.`] },
  { cmd: '/regulatoryCheck', label: ['Which rule stops an application?', 'ما القاعدة التي توقف الطلب؟'],
    reply: ['A debt service ratio over 50%. It runs before the score, so a high score cannot override it.', 'تجاوز نسبة عبء الدين 50%. تُطبَّق القاعدة قبل الدرجة ولا يمكن لدرجة مرتفعة أن تلغيها.'] },
  { cmd: '/marketInsight', label: ['How are arrears trending?', 'ما اتجاه التعثر؟'],
    reply: ['Arrears rose from 3.2% in January to 9.2% in December.', 'ارتفع معدل التعثر من 3.2% في يناير إلى 9.2% في ديسمبر.'] },
]

export function CopilotPage() {
  const { t } = useUI()
  const [chat, setChat] = useState([])
  const [input, setInput] = useState('')
  const end = useRef(null)
  useEffect(() => { if (chat.length) end.current?.scrollIntoView({ block: 'nearest' }) }, [chat])

  const send = text => {
    const q = text.trim()
    if (!q) return
    const hit = COMMANDS.find(c => q.startsWith(c.cmd) || c.label.includes(q))
    const reply = hit ? hit.reply : ['I only have fixed answers. Choose one of the questions.', 'لدي إجابات ثابتة فقط. اختر أحد الأسئلة.']
    setChat(c => [...c, { who: 'me', text: hit ? hit.label : [q, q] }, { who: 'bot', text: reply }])
    setInput('')
  }

  return (
    <>
      <PageHead title={t('Assistant', 'المساعد')}>
        <p>{t('No AI model is called. These are fixed answers filled from the sample data, to show how the real assistant would explain a decision without making one.', 'لا يُستدعى أي نموذج ذكاء اصطناعي. هذه إجابات ثابتة من بيانات العينة، توضح كيف يشرح المساعد القرار دون أن يتخذه.')}</p>
      </PageHead>
      <div className="split chat-split">
        <section className="panel chat" aria-label={t('Conversation', 'المحادثة')}>
          <div className="chat-log" aria-live="polite">
            {chat.length === 0 && <p className="chat-empty">{t('Pick a question to start.', 'اختر سؤالاً للبدء.')}</p>}
            {chat.map((m, i) => <p key={i} className={`msg msg-${m.who}`} dir="auto">{t(...m.text)}</p>)}
            <span ref={end} />
          </div>
          <form onSubmit={e => { e.preventDefault(); send(input) }}>
            <input dir={input ? 'auto' : undefined} value={input} onChange={e => setInput(e.target.value)} placeholder={t('Ask or type a command', 'اسأل أو اكتب أمراً')} aria-label={t('Message', 'الرسالة')} />
            <button type="submit" className="btn-primary" aria-label={t('Send', 'إرسال')}><SendHorizontal size={17} className="flip" /></button>
          </form>
        </section>
        <section aria-labelledby="q-t">
          <h2 id="q-t">{t('Questions it can answer', 'أسئلة يمكنه الإجابة عنها')}</h2>
          <ul className="questions">
            {COMMANDS.map(c => <li key={c.cmd}><button type="button" onClick={() => send(c.cmd)}><span>{t(...c.label)}</span><Num className="cmd">{c.cmd}</Num></button></li>)}
          </ul>
        </section>
      </div>
    </>
  )
}
