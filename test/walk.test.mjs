import test from 'node:test'
import assert from 'node:assert/strict'
import { perFloor, stepper } from '../site/core.js'
// 1초에 1.7걸음, 60번 재는 휴대폰을 흉내 낸다
const run = (sec, wave) => { const s = stepper(); let n = 0, r = 7; for (let i = 0; i < sec * 60; i++) { r = (r * 16807) % 2147483647; if (s(9.81 + wave(i / 60) + (r / 2147483647 - .5) * .8, i * 1000 / 60)) n++ } return n }
test('계단 오르는 걸음을 5% 안으로 센다', () => { for (const [hz, amp] of [[1.4, 2.5], [1.7, 3], [2.1, 4]]) { const n = run(60, (t) => amp * Math.sin(2 * Math.PI * hz * t) + amp * .4 * Math.sin(4 * Math.PI * hz * t)); assert.ok(Math.abs(n - 60 * hz) <= 60 * hz * .05, `${hz}: ${n}`) } })
test('가만히 있거나 승강기를 타면 세지 않는다', () => { assert.equal(run(60, () => 0), 0); assert.ok(run(20, (t) => (t < 2 ? .9 : t > 18 ? -.9 : 0)) <= 1) })
test('층당 걸음은 실제 층수로 맞추고 터무니없는 값은 버린다', () => { assert.equal(perFloor(252, 14), 18); assert.equal(perFloor(20, 14, 19), 19); assert.equal(perFloor(0, 5, 17), 17) })
