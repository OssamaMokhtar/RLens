import React, { useState } from 'react'
import data from '../lib/data'
import { useUI } from '../ui/useUI'
import { Num, PageHead } from '../ui/ui'

export function RegulationsRAG() {
  const { t } = useUI()
  const docs = data.regulatoryDocs
  const [openId, setOpenId] = useState(docs[0].id)
  const open = docs.find(d => d.id === openId)
  return (
    <>
      <PageHead title={t('Regulations', 'الأنظمة')}>
        <p>{t('Placeholder documents written for this prototype. They are not the wording of any regulator.', 'مستندات توضيحية أُعدت لهذا النموذج الأولي، ولا تمثل نص أي جهة تنظيمية.')}</p>
      </PageHead>
      <div className="split master">
        <ul className="picklist" aria-label={t('Documents', 'المستندات')}>
          {docs.map(d => (
            <li key={d.id}>
              <button type="button" aria-pressed={d.id === openId} onClick={() => setOpenId(d.id)}>
                <strong>{t(d.title, d.titleAr)}</strong>
                <span>{t(d.category, d.categoryAr)} · <Num>{d.date}</Num></span>
              </button>
            </li>
          ))}
        </ul>
        <article className="panel doc" aria-labelledby="doc-t">
          <h2 id="doc-t">{t(open.title, open.titleAr)}</h2>
          <p className="sub"><Num>{open.id}</Num> · <Num>{open.date}</Num></p>
          <ol>{open.points.map(p => <li key={p[0]}>{t(...p)}</li>)}</ol>
        </article>
      </div>
    </>
  )
}
