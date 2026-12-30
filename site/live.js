import { calls, check } from './core.js'
const FROM = 'https://raw.githubusercontent.com/mrbyun-bot/ask-again/main/data/mountain.json'

// 이번 주 GenRank.com 답변이 새로 나왔는지 확인하고 상태를 화면에 적는다.
// 늦거나(3초) 끊기거나(10초) 비었거나 실패하면 까닭을 알리고, 저장해 둔 답변을 계속 보여 주며, 다시 확인할 버튼을 낸다.
const $ = (id) => document.getElementById(id)
async function live() {
  const D = JSON.parse($('data').textContent)
  const age = Math.floor((Date.now() - Date.parse(D.week)) / 864e5)
  const kept = `${D.week}에 측정한 답변을 보여 드립니다.${age > 16 ? ` ${Math.floor(age / 7)}주 전 자료입니다.` : ''}`
  const say = (text, again = false) => { $('live').textContent = text; for (const e of document.querySelectorAll('[data-live]')) e.textContent = text; $('retry').hidden = !again }
  $('retry').onclick = live
  say('새 답변이 나왔는지 확인하고 있습니다.')
  const stop = new AbortController()
  const slow = setTimeout(() => say(`응답이 늦어지고 있습니다. 그동안 ${kept}`), 3000)
  const cut = setTimeout(() => stop.abort(), 10000)
  try {
    const r = await fetch(FROM, { signal: stop.signal })
    if (!r.ok) throw new Error(r.status)
    const got = check(await r.json(), D.week)
    if (got.state === 'empty') return say(`받은 답변이 비어 있어 ${kept}`, true)
    if (got.state === 'same') return say(kept)
    const picked = D.all.filter(([, name]) => got.answers.some((a) => calls(name, a)))
    if (!picked.length) return say(`새 답변에 정상까지 가는 산이 없어 ${kept}`, true)
    $('now').replaceChildren(...picked.flatMap(([id, name, floors], i) => {
      const a = document.createElement('a'); a.href = `${D.up}m/${id}/`; a.dataset.ride = ''; a.textContent = `${name} ${floors}층`
      return i ? [', ', a] : [a]
    }))
    $('diff')?.remove()
    say(`방금 받은 ${got.week} 측정 답변으로 바꿨습니다.`)
  } catch (e) {
    say(`${e.name === 'AbortError' ? '10초 안에 응답이 없어' : '새 답변을 받지 못해'} ${kept}`, true)
  } finally { clearTimeout(slow); clearTimeout(cut) }
}
live(); addEventListener('floor', live)
