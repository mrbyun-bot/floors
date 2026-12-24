import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { calls, change, fact, lead, josa, span, twin } from '../scripts/lib.mjs'
import { at, clock, minutes, tripText } from '../site/core.js'
test('정상까지 오르는 산만 센다', () => {
  const a = (...names) => ({ names })
  assert.ok(calls('아차산', a('아차산 · 용마산 연계 코스'))); assert.ok(calls('안산', a('Ansan')))
  assert.ok(!calls('안산', a('안산자락길', '안산 자락길'))); assert.ok(!calls('북한산', a('북한산 둘레길', '북한산 우이령길')))
  assert.ok(!calls('도봉산', a('도봉산', '도봉산 둘레길 코스')))
  assert.ok(!calls('남산', a('무남산', '남산타워'))); assert.ok(calls('인왕산', a('경복궁역 ➔ 인왕산 성곽길 ➔ 정상')))
})
test('답변에서 센 숫자대로만 말한다', () => {
  const q = { answers: [{ gentle: true, climb: [] }, { gentle: false, climb: ['x'] }] }
  assert.deepEqual(fact(q), { n: 2, gentle: 1, climb: 1 })
  assert.match(lead(fact(q)), /2곳 중 1곳이.*1곳이었습니다/); assert.match(lead({ n: 6, gentle: 6, climb: 0 }), /6곳 모두.*없었습니다/)
})
test('15층 집은 한 번에 14개 층을 오른다', () => {
  assert.equal(tripText(91, 15), '6번 반'); assert.equal(tripText(28, 15), '2번'); assert.equal(tripText(5, 15), '한 번보다 적게')
  assert.equal(minutes(140, 15, 180), 30); assert.equal(clock(95), '1시간 35분'); assert.equal(clock(60), '1시간')
})
test('길의 중간 지점을 맞게 읽는다', () => { const r = at([[0, 0, 0], [1000, 50, 20], [2000, 100, 30]], .75); assert.equal(r.km, 1.5); assert.equal(r.floor, 25) })
test('조사를 받침에 맞춘다', () => { assert.equal(josa('아차산', '을', '를'), '아차산을'); assert.equal(josa('선자령', '은', '는'), '선자령은') })
test('산 자료가 말이 된다', { skip: !existsSync('data/mountains.json') }, () => {
  const m = JSON.parse(readFileSync('data/mountains.json')); assert.ok(m.length >= 20); assert.equal(new Set(m.map((x) => x.id)).size, m.length)
  for (const x of m) { assert.ok(x.floors > 10 && x.floors < 600, x.name); assert.ok(x.km > .5 && x.km < 14, x.name); assert.ok(Math.abs(x.p.at(-1)[2] - x.floors) < 2, x.name); assert.ok(x.steep > 2 && x.steep < 45, x.name) }
})
test('같은 시간이라고 한 두 산 가운데 높이 차이가 가장 큰 짝을 찾는다', () => {
  const M = [['가산', 100], ['나산', 190], ['다산', 400]].map(([name, floors]) => ({ name, floors })), t = (min, max = min) => ({ min, max })
  const q = [{ slug: 's', answers: [{ ai: 'openai/x', names: ['가산', '나산', '다산'], times: { 가산: t(120), 나산: t(120), 다산: t(300) } }] }]
  const w = twin(q, M); assert.deepEqual([w.low.name, w.high.name, w.ai], ['가산', '나산', 'ChatGPT']); assert.equal(twin([], M), null); assert.equal(span(t(90, 120)), '1시간 30분에서 2시간')
  const c = change({ answers: [{ names: ['가산', '나산'] }] }, { answers: [{ names: ['나산', '다산 둘레길', '다산'] }, { names: ['가산 폭포'] }] }, M)
  assert.deepEqual([c.fresh.map((m) => m.name), c.gone.map((m) => m.name)], [['가산'], []])
})
