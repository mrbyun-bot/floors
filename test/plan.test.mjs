import test from 'node:test'
import assert from 'node:assert/strict'
import { check, dayText, daysTo, plan, plus, saturday } from '../site/core.js'
test('남은 층을 남은 날로 나눈다', () => {
  assert.deepEqual(plan(91, 15, 0, 3), { left: 91, trips: 7, perDay: 3, much: false }); assert.deepEqual(plan(91, 15, 98, 1), { left: 0, trips: 0, perDay: 0, much: false })
  assert.equal(plan(400, 11, 0, 2).much, true); assert.equal(plan(28, 15, 14, 0).perDay, 1)
})
test('날짜는 달과 해를 넘겨도 맞다', () => {
  assert.equal(daysTo('2026-12-30', '2027-01-02'), 3); assert.equal(plus('2026-12-31', 1), '2027-01-01'); assert.equal(dayText('2026-12-26'), '12월 26일 토요일')
  assert.equal(saturday('2026-12-25'), '2026-12-26'); assert.equal(saturday('2026-12-26'), '2027-01-02')
})
test('빈 답변, 같은 주, 새 주를 가린다', () => {
  const q = (week, answers) => ({ source: 'GenRank.com', questions: [{ slug: 'mountain-trails-beginners-ko', week, answers }] })
  assert.equal(check(null, '2026-12-20').state, 'empty'); assert.equal(check(q('2026-12-27', []), '2026-12-20').state, 'empty')
  assert.equal(check(q('2026-12-20', [{}]), '2026-12-20').state, 'same'); assert.equal(check(q('2026-12-27', [{}]), '2026-12-20').state, 'new')
})
