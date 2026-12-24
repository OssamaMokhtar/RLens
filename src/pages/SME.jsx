import React, { useState } from 'react'
import { useUI } from '../ui/useUI'
import { SECTORS } from '../ui/text'
import { Money, Num, PageHead } from '../ui/ui'

const PURPOSES = {
  'Working capital': 'رأس المال العامل',
  Equipment: 'تمويل المعدات',
  Expansion: 'التوسع',
  Inventory: 'المخزون',
}
const BLANK = { name: '', sector: 'Retail', purpose: 'Working capital', amount: '' }

export function SMELending({ sme, setSme }) {
  const { t } = useUI()
  const [form, setForm] = useState(BLANK)
  const [errors, setErrors] = useState({})
  const [added, setAdded] = useState(null)
  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: undefined })) }

  const submit = e => {
    e.preventDefault()
    const amount = Number(form.amount)
    const found = {}
    if (!form.name.trim()) found.name = t('Enter the business name.', 'أدخل اسم المنشأة.')
    if (!(amount > 0)) found.amount = t('Enter an amount above zero.', 'أدخل مبلغاً أكبر من صفر.')
    setErrors(found)
    if (Object.keys(found).length) { document.getElementById(found.name ? 'sme-name' : 'sme-amount').focus(); return }
    const id = `SME-${String(sme.length + 1).padStart(3, '0')}`
    setSme(list => [{ ...form, id, amount, name: form.name.trim(), nameAr: form.name.trim() }, ...list])
    setAdded(id)
    setForm(BLANK)
  }

  return (
    <>
      <PageHead title={t('SME lending', 'تمويل المنشآت')} />
      <div className="split sme">
        <section aria-labelledby="sme-q">
          <h2 id="sme-q">{t(`${sme.length} waiting for review`, `${sme.length} بانتظار المراجعة`)}</h2>
          <ul className="rows">
            {sme.map(a => (
              <li key={a.id} className={a.id === added ? 'just-added' : ''}>
                <div><strong dir="auto">{t(a.name, a.nameAr)}</strong><span><Num>{a.id}</Num></span></div>
                <div><span>{t(a.sector, SECTORS[a.sector])}</span><span>{t(a.purpose, PURPOSES[a.purpose])}</span></div>
                <Money value={a.amount} />
              </li>
            ))}
          </ul>
          <p className="fine">{t('SME files are not scored in this prototype. They need financial statements, which the sample does not include.', 'لا تُقيَّم ملفات المنشآت في هذا النموذج الأولي، إذ تتطلب قوائم مالية غير متوفرة في العينة.')}</p>
        </section>

        <form className="panel form" onSubmit={submit} noValidate>
          <h2>{t('New SME application', 'طلب تمويل جديد')}</h2>
          <div className="field">
            <label htmlFor="sme-name">{t('Business name', 'اسم المنشأة')}</label>
            <input id="sme-name" dir="auto" value={form.name} onChange={e => set('name', e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'sme-name-err' : undefined} />
            {errors.name && <p id="sme-name-err" className="error">{errors.name}</p>}
          </div>
          <div className="field">
            <label htmlFor="sme-amount">{t('Amount in AED', 'المبلغ بالدرهم')}</label>
            <input id="sme-amount" type="number" inputMode="numeric" min="1" dir="ltr" value={form.amount} onChange={e => set('amount', e.target.value)} aria-invalid={!!errors.amount} aria-describedby={errors.amount ? 'sme-amount-err' : undefined} />
            {errors.amount && <p id="sme-amount-err" className="error">{errors.amount}</p>}
          </div>
          <div className="field">
            <label htmlFor="sme-sector">{t('Sector', 'القطاع')}</label>
            <select id="sme-sector" value={form.sector} onChange={e => set('sector', e.target.value)}>
              {Object.entries(SECTORS).map(([en, ar]) => <option key={en} value={en}>{t(en, ar)}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="sme-purpose">{t('Purpose', 'الغرض')}</label>
            <select id="sme-purpose" value={form.purpose} onChange={e => set('purpose', e.target.value)}>
              {Object.entries(PURPOSES).map(([en, ar]) => <option key={en} value={en}>{t(en, ar)}</option>)}
            </select>
          </div>
          <button type="submit" className="btn-primary">{t('Add to the queue', 'إضافة إلى القائمة')}</button>
          <p className="fine" role="status">{added ? t(`${added} added. It stays until you reload.`, `تمت إضافة ${added}. يبقى الطلب حتى إعادة تحميل الصفحة.`) : ''}</p>
        </form>
      </div>
    </>
  )
}
