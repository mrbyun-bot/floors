// GenRank.com API로 산 질문 5개의 답변을 받습니다. 매주 자동 실행은 키가 있는 ask-again 저장소에서 같은 코드로 돌고, 이 저장소는 그 결과를 가져옵니다.
import { mkdir, writeFile } from 'node:fs/promises'
import { read } from './answer-lib.mjs'
const KEY = process.env.GENRANK_API_KEY
if (!KEY) { console.error('GENRANK_API_KEY가 없습니다'); process.exit(1) }
const SLUGS = ['mountain-trails-beginners-ko', 'mountains-hiking-ko', 'travel-mountains-best-general', 'travel-mountains-best-general-2', 'hiking-destinations-breathtaking-ko']
const questions = []
for (const slug of SLUGS) {
  await new Promise((r) => setTimeout(r, 6300))
  const r = await fetch(`https://www.genrank.com/api/v2/questions/${slug}/results?language=ko`, { headers: { Authorization: `Bearer ${KEY}` }, signal: AbortSignal.timeout(30000) })
  if (!r.ok) throw new Error(`${slug} ${r.status}`)
  const d = await r.json()
  questions.push({ slug, text: d.question.text, week: d.week_start, answers: d.responses.map((x) => ({ ai: x.model_id, names: x.entities.map((e) => e.name), ...read(x.response_text ?? '', x.entities.map((e) => e.name)) })) })
}
await mkdir('data', { recursive: true })
await writeFile('data/answers.json', JSON.stringify({ source: 'GenRank.com', fetched: new Date().toISOString().slice(0, 10), questions }, null, 1) + '\n')
console.log(questions.map((q) => `${q.text} 답변 ${q.answers.length}개`).join('\n'))
