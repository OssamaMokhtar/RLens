// Illustrative points rule for the prototype. Not a trained model and not
// calibrated: the weights are hand-set so the demo behaves sensibly.
// Scale and grades follow docs/07-scoring-logic.md §1.3 (300–850).
// Per ADR-003 the DSR cap is a gate checked before the score, and per ADR-002
// the score only ever produces a recommendation for a credit officer.

export const SCORE_MIN = 300
export const SCORE_MAX = 850
export const DSR_CAP = 0.5
export const DSR_MARGINAL = 0.45

const clamp01 = v => Math.min(1, Math.max(0, v))

// `max` is the most points a factor can add. The six maxima total 550.
export const FACTORS = [
  { key: 'bureauScore', max: 140, min: 300, top: 900, step: 5, share: v => (v - 300) / 600 },
  { key: 'cashflow', max: 125, min: 0, top: 1, step: 0.01, share: v => v },
  { key: 'employmentStability', max: 95, min: 0, top: 1, step: 0.01, share: v => v },
  { key: 'dsr', max: 80, min: 0, top: 0.7, step: 0.01, share: v => 1 - v / 0.7 },
  { key: 'existingDebtBurden', max: 65, min: 0, top: 1, step: 0.01, share: v => 1 - v },
  { key: 'fraudRisk', max: 45, min: 0, top: 0.3, step: 0.01, share: v => 1 - v / 0.3 },
]

const points = (factor, value) => Math.round(factor.max * clamp01(factor.share(value)))

export function scoreOf(inputs) {
  return FACTORS.reduce((sum, f) => sum + points(f, inputs[f.key]), SCORE_MIN)
}

// The comparison point is the average applicant in `reference`. Everything is
// in whole points, so baseline + contributions always equals the score shown.
export function explain(inputs, reference) {
  const rows = FACTORS.map(f => {
    const average = Math.round(reference.reduce((s, r) => s + points(f, r[f.key]), 0) / reference.length)
    return { key: f.key, average, delta: points(f, inputs[f.key]) - average }
  })
  const baseline = rows.reduce((s, r) => s + r.average, SCORE_MIN)
  return { baseline, rows, score: rows.reduce((s, r) => s + r.delta, baseline) }
}

const GRADES = [
  [800, 'AAA'], [750, 'AA'], [700, 'A'], [650, 'BBB'], [600, 'BB'],
  [550, 'B'], [500, 'CCC'], [450, 'CC'], [400, 'C'], [300, 'D'],
]

export const gradeOf = score => GRADES.find(([floor]) => score >= floor)[1]

export function nextGrade(score) {
  const above = GRADES.filter(([floor]) => floor > score).pop()
  return above ? { grade: above[1], needs: above[0] - score } : null
}

// 'stop' is a policy decline with a reason; the other three are suggestions.
export function assess(inputs) {
  const score = scoreOf(inputs)
  const outcome =
    inputs.dsr > DSR_CAP ? 'stop' :
    score < 550 ? 'decline' :
    score >= 700 && inputs.dsr < DSR_MARGINAL ? 'approve' :
    'refer'
  return { score, grade: gradeOf(score), outcome }
}
