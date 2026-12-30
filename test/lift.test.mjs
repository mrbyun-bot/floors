import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { face, lit } from '../site/dots.js'
import { hidden, tall, view } from '../scripts/lift.mjs'
const M = JSON.parse(readFileSync('data/mountains.json')), V = JSON.parse(readFileSync('data/views.json'))
test('층 표시기는 네 칸이고 숫자마다 다르게 켜진다', () => { assert.equal(face(7), '   7'); assert.equal(face(274, '^'), '^274'); assert.equal(new Set([...'0123456789'].map(lit)).size, 10) })
test('층수를 아는 건물에 견준다', () => { assert.equal(tall(91), '63빌딩 꼭대기와 비슷한 높이'); assert.equal(tall(274), '롯데월드타워의 1.4배 높이'); assert.equal(tall(35), '63빌딩 높이의 39%') })
test('마주 보는 두 산은 방향이 반대이고 거리가 같다', () => {
  for (const m of M) for (const v of V[m.id]) { const w = V[v.id].find((x) => x.id === m.id); assert.ok(Math.abs(w.km - v.km) < .2, m.name); assert.ok(Math.abs(Math.abs(v.az - w.az) - 180) < 3, `${m.name} ${v.id}`) }
})
test('가까운 산 뒤에 숨은 봉우리에는 이름을 달지 않는다', () => {
  const near = { km: 1, az: 10, alt: 4, line: [[5, 4], [10, 4], [15, 4]] }, far = { km: 9, az: 10, alt: 2, line: [[9, 2], [10, 2]] }
  assert.ok(hidden(far, [near, far])); assert.ok(!hidden(near, [near, far])); assert.ok(!hidden({ ...far, alt: 5 }, [near]))
})
test('모든 산의 풍경이 다른 산의 페이지로 이어진다', () => { for (const m of M) { const h = view(m, V, M, '../../'); assert.ok(!/NaN|undefined/.test(h), m.name); assert.ok(V[m.id].length === 0 || /data-ride/.test(h), m.name) } })
