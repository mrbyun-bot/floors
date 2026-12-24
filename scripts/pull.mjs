// 산 답변은 ask-again 저장소가 GenRank.com API로 매주 받아 둡니다. 여기서는 그 결과를 가져오기만 해 키가 필요 없습니다.
import { writeFile } from 'node:fs/promises'
const r = await fetch('https://raw.githubusercontent.com/mrbyun-bot/ask-again/main/data/mountain.json')
if (!r.ok) throw new Error(`자료를 가져오지 못했습니다 (${r.status})`)
const d = await r.json()
if (d.source !== 'GenRank.com' || !d.questions?.length || d.questions.some((q) => !q.answers?.length)) throw new Error('자료 모양이 달라 바꾸지 않습니다')
await writeFile('data/answers.json', JSON.stringify(d, null, 1) + '\n'); console.log(`${d.questions[0].week} 측정 자료, 질문 ${d.questions.length}개`)
