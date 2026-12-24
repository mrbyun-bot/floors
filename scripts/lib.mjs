export const FLOOR = 2.8
import { aiName, calls } from '../site/core.js'
export { aiName, calls }
export const mentions = (name, questions) => questions.map((q) => ({ slug: q.slug, text: q.text, n: q.answers.length, by: q.answers.filter((a) => calls(name, a)).map((a) => aiName(a.ai)) })).filter((q) => q.by.length)
export function fact(q) {
  const n = q.answers.length, gentle = q.answers.filter((a) => a.gentle).length, climb = q.answers.filter((a) => a.climb.length).length
  return { n, gentle, climb }
}
export const lead = ({ n, gentle, climb }) => `초보자에게 좋은 등산 코스를 물었더니 AI ${n}곳 ${gentle === n ? '모두' : `중 ${gentle}곳이`} “완만하다”는 말을 썼습니다. ${climb ? `얼마나 올라가는지 숫자로 알려 준 곳은 ${climb}곳이었습니다.` : '얼마나 올라가는지 숫자로 알려 준 곳은 없었습니다.'}`
export const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 44032; return w + (c >= 0 && c % 28 ? a : b) }
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// 한 AI가 한 답에서 같은 시간이라고 한 두 산 가운데, 오르는 높이가 가장 다른 짝을 찾습니다.
export function twin(questions, M) {
  let best = null
  for (const q of questions) for (const a of q.answers) {
    const L = M.filter((m) => a.times?.[m.name] && calls(m.name, a)).map((m) => ({ m, t: a.times[m.name] }))
    for (const x of L) for (const y of L) {
      if (x.t.min !== y.t.min || x.t.max !== y.t.max || x.m.floors >= y.m.floors) continue
      const r = y.m.floors / x.m.floors; if (r >= 1.3 && (!best || r > best.r)) best = { r, low: x.m, high: y.m, t: x.t, ai: aiName(a.ai), slug: q.slug }
    }
  }
  return best
}
export const span = ({ min, max }) => { const f = (n) => n < 60 ? `${n}분` : `${Math.floor(n / 60)}시간${n % 60 ? ` ${n % 60}분` : ''}`; return min === max ? f(min) : `${f(min)}에서 ${f(max)}` }
export const told = (name, questions) => questions.flatMap((q) => q.answers.filter((a) => a.times?.[name] && calls(name, a)).map((a) => ({ ai: aiName(a.ai), t: a.times[name] })))
// 지난주와 견주어 새로 꼽힌 산과 빠진 산
export function change(first, last, M) {
  const has = (answers) => M.filter((m) => answers.some((a) => calls(m.name, a)))
  const now = has(first.answers); if (!last) return { now, fresh: [], gone: [] }
  const old = has(last.answers); return { now, fresh: now.filter((m) => !old.includes(m)), gone: old.filter((m) => !now.includes(m)) }
}
