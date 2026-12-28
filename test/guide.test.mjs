import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { about, guide, twinGentle } from '../scripts/lib.mjs'
import { at, kmAt } from '../site/core.js'
const M = JSON.parse(readFileSync('data/mountains.json')), A = JSON.parse(readFileSync('data/answers.json'))
test('들려줄 말은 답변에 있는 말만 쓴다', () => {
  const q = [{ answers: [{ ai: 'openai/x', names: ['가산'], say: { 가산: '초보' }, times: { 가산: { min: 60, max: 90 } } }, { ai: 'google/y', names: ['나산'], say: { 나산: '완만' }, times: {} }] }]
  assert.deepEqual(about('가산', q).map((x) => x.text), ['ChatGPT는 이 산을 말하며 “초보”라는 말을 썼습니다', 'ChatGPT는 약 1시간에서 1시간 30분이라고 했습니다']); assert.deepEqual(about('다산', q), [])
})
test('모든 산에서 안내가 층 순서대로 있고 정상에서 끝난다', () => { for (const m of M) { const g = guide(m, A.questions, (km) => at(m.p, Math.min(1, km * 1000 / m.p.at(-1)[0])).floor); assert.ok(g.every((x, i) => !i || x[0] > g[i - 1][0]), m.name); assert.equal(g.at(-1)[0], m.floors) } })
test('층수에서 산길 거리를 되찾는다', () => { const p = [[0, 10, 0], [1000, 38, 10], [2000, 66, 20]]; assert.equal(kmAt(p, 5), .5); assert.equal(kmAt(p, 0), 0); assert.equal(kmAt(p, 99), 2) })
test('같은 답에서 완만하다고 한 두 산만 견준다', () => {
  const L = [{ name: '가산', floors: 90 }, { name: '나산', floors: 270 }], a = (say) => [{ slug: 'q', answers: [{ ai: 'openai/x', names: ['가산', '나산'], say }] }]
  assert.equal(twinGentle(a({ 가산: '완만', 나산: '완만' }), L).r, 3); assert.equal(twinGentle(a({ 가산: '완만', 나산: '초보' }), L), null)
})
