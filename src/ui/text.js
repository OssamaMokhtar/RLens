// Shared [English, Arabic] labels. Page-specific copy lives next to its page.
export const OUTCOMES = {
  approve: ['Suggest approve', 'اقتراح بالموافقة'],
  refer: ['Needs review', 'يحتاج إلى مراجعة'],
  decline: ['Suggest decline', 'اقتراح بالرفض'],
  stop: ['Stopped by policy', 'موقوف بموجب السياسة'],
}

export const RATINGS = {
  low: ['Low', 'منخفض'],
  medium: ['Medium', 'متوسط'],
  high: ['High', 'مرتفع'],
}

export const SECTORS = {
  Retail: 'التجزئة',
  Construction: 'البناء',
  Healthcare: 'الرعاية الصحية',
  Technology: 'التقنية',
  Agriculture: 'الزراعة',
}

export const FACTOR_TEXT = {
  bureauScore: { name: ['Bureau score', 'درجة المكتب الائتماني'], hint: ['Higher is better', 'الأعلى أفضل'] },
  cashflow: { name: ['Cash flow consistency', 'انتظام التدفق النقدي'], hint: ['Higher is better', 'الأعلى أفضل'] },
  employmentStability: { name: ['Employment stability', 'الاستقرار الوظيفي'], hint: ['Higher is better', 'الأعلى أفضل'] },
  dsr: { name: ['Debt service ratio', 'نسبة عبء الدين'], hint: ['Lower is better. Cap 50%', 'الأقل أفضل. الحد 50%'] },
  existingDebtBurden: { name: ['Existing debt', 'الديون القائمة'], hint: ['Lower is better', 'الأقل أفضل'] },
  fraudRisk: { name: ['Fraud signal', 'مؤشر الاحتيال'], hint: ['Lower is better', 'الأقل أفضل'] },
}

export const ALERT_STATUS = {
  NEW: ['New', 'جديد'],
  ASSIGNED: ['Assigned', 'مُسند'],
  INVESTIGATING: ['Investigating', 'قيد التحقيق'],
  ESCALATED: ['Escalated', 'مُصعّد'],
  RESOLVED: ['Resolved', 'مغلق'],
}

export const ALERT_RISK = {
  CRITICAL: ['Critical', 'حرج'],
  HIGH: ['High', 'مرتفع'],
  MEDIUM: ['Medium', 'متوسط'],
}

// Arabic counts 3 to 10 with the plural noun, and 11 upwards with the singular.
const few = n => n % 100 >= 3 && n % 100 <= 10
export const monthsAr = n => (few(n) ? `${n} أشهر` : `${n} شهراً`)
export const pointsAr = n => (n === 1 ? 'نقطة واحدة' : n === 2 ? 'نقطتان' : few(n) ? `${n} نقاط` : `${n} نقطة`)

export const STAFF = { 'Omar Fahad': 'عمر فهد', 'Ahmed Khalid': 'أحمد خالد' }

export const signed = n => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0')
