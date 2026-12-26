// 화면과 시험이 함께 쓰는 계산
export const trips = (floors, home) => Math.round((floors / (home - 1)) * 2) / 2
export const tripText = (floors, home) => { const r = trips(floors, home); return r < 1 ? '한 번보다 적게' : r % 1 ? `${Math.floor(r)}번 반` : `${r}번` }
export const minutes = (floors, home, sec) => Math.round((sec / (home - 1)) * floors / 60)
export const clock = (min) => min < 60 ? `${min}분` : `${Math.floor(min / 60)}시간${min % 60 ? ` ${min % 60}분` : ''}`
export function at(p, t) {
  const x = t * p.at(-1)[0]; let i = p.findIndex((q) => q[0] >= x); if (i < 1) i = 1
  const a = p[i - 1], b = p[i], u = (x - a[0]) / (b[0] - a[0] || 1)
  return { km: x / 1000, floor: a[2] + (b[2] - a[2]) * u, i, u }
}

// 거꾸로, 그만큼 올랐을 때 산길로는 몇 km 지점인지
export function kmAt(p, floor) { const i = p.findIndex((q) => q[2] >= floor); if (i < 1) return (i < 0 ? p.at(-1) : p[0])[0] / 1000; const a = p[i - 1], b = p[i]; return (a[0] + (b[0] - a[0]) * (floor - a[2]) / (b[2] - a[2] || 1)) / 1000 }

// 산에 가는 날까지 우리 집 계단으로 같은 높이를 나눠 오르는 연습표. days는 오늘부터 가기 전날까지 날수입니다.
export function plan(floors, home, done, days) {
  const left = Math.max(0, floors - done), trips = Math.ceil(left / (home - 1)), perDay = Math.ceil(trips / Math.max(1, days))
  return { left, trips, perDay, much: perDay > 8 }
}
export const daysTo = (today, date) => Math.round((Date.UTC(...ymd(date)) - Date.UTC(...ymd(today))) / 864e5)
const ymd = (s) => { const [y, m, d] = s.split('-').map(Number); return [y, m - 1, d] }
export const dayText = (d) => { const p = ymd(d); return `${p[1] + 1}월 ${p[2]}일 ${'일월화수목금토'[new Date(Date.UTC(...p)).getUTCDay()]}요일` }
export const plus = (d, n) => { const p = ymd(d); return new Date(Date.UTC(p[0], p[1], p[2] + n)).toISOString().slice(0, 10) }
export const saturday = (today) => plus(today, ((6 - new Date(Date.UTC(...ymd(today))).getUTCDay() + 7) % 7) || 7)
// 새로 받은 답변이 쓸 만한지, 이 화면보다 새것인지 봅니다.
export function check(d, week) {
  const q = d?.questions?.find((x) => x.slug === 'mountain-trails-beginners-ko')
  if (d?.source !== 'GenRank.com' || !q?.answers?.length) return { state: 'empty' }
  return q.week > week ? { state: 'new', week: q.week, answers: q.answers } : { state: 'same', week: q.week }
}
const NAMES = { 'openai': 'ChatGPT', 'anthropic': 'Claude', 'google': 'Gemini', 'serpapi/google-ai-overview': '구글 AI 개요', 'serpapi/naver-ai-mode': '네이버 AI탭', 'serpapi/naver-ai-overview': '네이버 AI 브리핑' }
export const aiName = (id) => NAMES[id] ?? NAMES[id.split('/')[0]] ?? id
const OTHER = /자락길|둘레길|우이령|폭포|계곡|수통골/ // 정상으로 가지 않는 길
// 정상까지 오르는 산으로 부른 것만 셉니다. 둘레길·자락길은 오르는 높이가 달라 뺍니다.
export function calls(name, answer) {
  // 같은 답이 그 산의 둘레길을 권했다면 산 이름만 따로 적혀 있어도 정상을 권한 것으로 보지 않습니다.
  if (answer.names.some((x) => x.includes(name) && OTHER.test(x))) return false
  return answer.names.some((x) => {
    if (OTHER.test(x) || (name === '안산' && /광덕/.test(x))) return false
    if (name === '안산' && x === 'Ansan') return true
    return new RegExp(`(^|[^가-힣])${name}($|[^가-힣]|정상|성곽)`).test(x)
  })
}
// 휴대폰 움직임에서 걸음을 센다. 중력을 뺀 세기가 문턱을 넘었다가 다시 내려오면 한 걸음, 0.3초 안에는 한 번만.
export function stepper(limit = 1.1) {
  let mean, low, last = -1e9, prev, ready = true
  return (g, t) => {
    if (mean === undefined) { mean = low = g; prev = t; return false }
    const dt = Math.min(200, t - prev); prev = t
    mean += (g - mean) * dt / (dt + 900); low += (g - low) * dt / (dt + 60)
    const v = low - mean
    if (v < 0) ready = true
    if (ready && v > limit && t - last > 300) { ready = false; last = t; return true }
    return false
  }
}
// 실제로 오른 층수를 알게 되면 한 층 걸음 수를 그 사람에게 맞춘다
export const perFloor = (steps, floors, old = 19) => { const n = Math.round(steps / floors); return steps > 0 && n >= 10 && n <= 32 ? n : old }
