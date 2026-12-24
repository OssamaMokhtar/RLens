import test from 'node:test'
import assert from 'node:assert/strict'
import { applications } from './data.js'
import { FACTORS, SCORE_MAX, SCORE_MIN, assess, explain, gradeOf, nextGrade, scoreOf } from './scoring.js'

const grid = f => Array.from({ length: 21 }, (_, i) => f.min + ((f.top - f.min) * i) / 20)

test('baseline plus contributions equals the score, for every applicant and slider position', () => {
  for (const app of applications) for (const f of FACTORS) for (const v of grid(f)) {
    const inputs = { ...app, [f.key]: v }
    const { baseline, rows, score } = explain(inputs, applications)
    assert.equal(baseline + rows.reduce((s, r) => s + r.delta, 0), score)
    assert.equal(score, scoreOf(inputs))
  }
})

test('score stays on the documented 300–850 scale and reaches both ends', () => {
  const best = {}, worst = {}
  for (const f of FACTORS) {
    const up = f.share(f.top) > f.share(f.min)
    best[f.key] = up ? f.top : f.min
    worst[f.key] = up ? f.min : f.top
  }
  assert.equal(scoreOf(best), SCORE_MAX)
  assert.equal(scoreOf(worst), SCORE_MIN)
})

test('each factor only ever moves the score in its stated direction', () => {
  for (const f of FACTORS) {
    const scores = grid(f).map(v => scoreOf({ ...applications[0], [f.key]: v }))
    const sign = f.share(f.top) > f.share(f.min) ? 1 : -1
    scores.slice(1).forEach((s, i) => assert.ok((s - scores[i]) * sign >= 0, f.key))
  }
})

test('the DSR cap stops an application whatever its score', () => {
  const strong = { bureauScore: 900, cashflow: 1, employmentStability: 1, existingDebtBurden: 0, fraudRisk: 0 }
  assert.equal(assess({ ...strong, dsr: 0.5 }).outcome, 'refer')
  const over = assess({ ...strong, dsr: 0.51 })
  assert.ok(over.score >= 700)
  assert.equal(over.outcome, 'stop')
})

test('grade boundaries match docs/07 §1.3', () => {
  const expected = { 850: 'AAA', 800: 'AAA', 799: 'AA', 750: 'AA', 700: 'A', 699: 'BBB', 650: 'BBB', 600: 'BB', 550: 'B', 549: 'CCC', 500: 'CCC', 450: 'CC', 400: 'C', 399: 'D', 300: 'D' }
  for (const [s, g] of Object.entries(expected)) assert.equal(gradeOf(Number(s)), g)
  assert.deepEqual(nextGrade(690), { grade: 'A', needs: 10 })
  assert.equal(nextGrade(820), null)
})
