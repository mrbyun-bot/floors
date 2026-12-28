// GenRank.com API로 산 질문 5개와 지난주 초보 질문의 답변을 받습니다. 매주 자동 실행은 키가 있는 ask-again 저장소에서 같은 코드로 돌고, 이 저장소는 그 결과를 가져옵니다.
import { mkdir, writeFile } from 'node:fs/promises'
import { read, times, warned } from './answer-lib.mjs'
const KEY = process.env.GENRANK_API_KEY
if (!KEY) { console.error('GENRANK_API_KEY가 없습니다'); process.exit(1) }
const SLUGS = ['mountain-trails-beginners-ko', 'mountains-hiking-ko', 'travel-mountains-best-general', 'travel-mountains-best-general-2', 'hiking-destinations-breathtaking-ko']
const questions = []
const get = async (slug, more = '') => {
  await new Promise((r) => setTimeout(r, 6300))
  const r = await fetch(`https://www.genrank.com/api/v2/questions/${slug}/results?language=ko${more}`, { headers: { Authorization: `Bearer ${KEY}` }, signal: AbortSignal.timeout(30000) })
  if (!r.ok) throw new Error(`${slug} ${r.status}`)
  return r.json()
}
// 초보 질문에서는 "초보에게 힘들다"고만 한 산을 뺍니다.
const picked = (slug, x) => {
  const all = x.entities.map((e) => e.name), no = slug === SLUGS[0] ? warned(x.response_text ?? '', all) : []
  if (no.length) console.log(`${x.model_id}: 초보에게 힘들다고 한 곳 ${no.join(', ')}`)
  return all.filter((n) => !no.some((w) => n.includes(w))) // "북한산"이 힘들다고 했으면 "북한산 백운대"도 뺍니다
}
for (const slug of SLUGS) {
  const d = await get(slug)
  questions.push({ slug, text: d.question.text, week: d.week_start, answers: d.responses.map((x) => { const all = x.entities.map((e) => e.name), text = x.response_text ?? ''; return { ai: x.model_id, names: picked(slug, x), ...read(text, all), times: times(text, all) } }) })
}
// 지난주 초보 질문에서 꼽힌 이름. 이번 주와 무엇이 달라졌는지 보여 줄 때 씁니다. 없으면 비워 둡니다.
let last = null
try {
  const w = new Date(new Date(questions[0].week + 'T00:00:00Z') - 7 * 864e5).toISOString().slice(0, 10), d = await get(SLUGS[0], `&week=${w}`)
  if (d.week_start === w && d.responses?.length) last = { week: w, answers: d.responses.map((x) => ({ ai: x.model_id, names: picked(SLUGS[0], x) })) }
} catch (e) { console.log('지난주 자료 없음', e.message) }
await mkdir('data', { recursive: true })
await writeFile('data/answers.json', JSON.stringify({ source: 'GenRank.com', fetched: new Date().toISOString().slice(0, 10), questions, last }, null, 1) + '\n')
console.log(questions.map((q) => `${q.text} 답변 ${q.answers.length}개`).join('\n'))
