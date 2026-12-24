export const FLOOR = 2.8
const NAMES = { 'openai': 'ChatGPT', 'anthropic': 'Claude', 'google': 'Gemini', 'serpapi/google-ai-overview': '구글 AI 개요', 'serpapi/naver-ai-mode': '네이버 AI탭', 'serpapi/naver-ai-overview': '네이버 AI 브리핑' }
export const aiName = (id) => NAMES[id] ?? NAMES[id.split('/')[0]] ?? id
// 정상까지 오르는 산으로 부른 것만 셉니다. 둘레길·자락길은 오르는 높이가 달라 뺍니다.
export function calls(name, answer) {
  // 같은 답이 그 산의 둘레길을 권했다면 산 이름만 따로 적혀 있어도 정상을 권한 것으로 보지 않습니다.
  if (answer.names.some((x) => x.includes(name) && /자락길|둘레길|우이령/.test(x))) return false
  return answer.names.some((x) => {
    if (/자락길|둘레길|우이령/.test(x)) return false
    if (name === '안산' && x === 'Ansan') return true
    return new RegExp(`(^|[^가-힣])${name}($|[^가-힣]|정상|성곽)`).test(x)
  })
}
export const mentions = (name, questions) => questions.map((q) => ({ slug: q.slug, text: q.text, n: q.answers.length, by: q.answers.filter((a) => calls(name, a)).map((a) => aiName(a.ai)) })).filter((q) => q.by.length)
export function fact(q) {
  const n = q.answers.length, gentle = q.answers.filter((a) => a.gentle).length, climb = q.answers.filter((a) => a.climb.length).length
  return { n, gentle, climb }
}
export const lead = ({ n, gentle, climb }) => `초보자에게 좋은 등산 코스를 물었더니 AI ${n}곳 ${gentle === n ? '모두' : `중 ${gentle}곳이`} “완만하다”는 말을 썼습니다. ${climb ? `얼마나 올라가는지 숫자로 알려 준 곳은 ${climb}곳이었습니다.` : '얼마나 올라가는지 숫자로 알려 준 곳은 없었습니다.'}`
export const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 44032; return w + (c >= 0 && c % 28 ? a : b) }
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
