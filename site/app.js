import { at, calls, check, clock, dayText, daysTo, minutes, plan, plus, saturday, tripText } from './core.js'
const D = JSON.parse(document.getElementById('data').textContent), $ = (i) => document.getElementById(i), m = D.m, W = 1000, H = 430
const store = { get(k) { try { return JSON.parse(localStorage.getItem('floors-' + k)) } catch { return null } }, set(k, v) { try { localStorage.setItem('floors-' + k, JSON.stringify(v)) } catch {} } }
let home = Math.min(70, Math.max(2, Number(store.get('home')) || 15)), sec = store.get('sec')
if (!Number.isInteger(sec?.s) || !Number.isInteger(sec?.home)) sec = null

const go = $('go'), clip = $('clip'), ys = D.ys, H0 = D.base
function move() {
  const t = go.value / 1000, a = at(m.p, t), n = Math.round(a.floor), x = t * W
  const y = ys[a.i - 1] + (ys[a.i] - ys[a.i - 1]) * a.u, up = a.floor / m.floors, fy = H0 - (H0 - ys.at(-1)) * Math.min(1, up)
  clip.setAttribute('width', x); $('man').style.left = `${t * 100}%`; $('man').style.top = `${y / H * 100}%`; $('man').classList.toggle('end', t > .9)
  $('lit').style.height = `${Math.min(100, up * 100)}%`; $('line').style.top = `${fy / H * 100}%`
  $('n').textContent = n
  $('where').textContent = t > .995 ? D.full : t < .005 ? '출발 전입니다' : `${a.km.toFixed(1)}km 걸어 오른 높이`
  go.setAttribute('aria-valuetext', `${a.km.toFixed(1)}킬로미터 지점, ${n}층`)
}
go.oninput = move
let drag = false
const pull = (e) => { const r = $('hill').getBoundingClientRect(); go.value = Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * 1000); move() }
$('wall').onpointerdown = (e) => { drag = true; pull(e) }
addEventListener('pointermove', (e) => drag && pull(e)); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { drag = false })

function steps() {
  $('hf').textContent = home + '층'
  $('trip').textContent = tripText(m.floors, home)
  document.querySelectorAll('[data-f]').forEach((e) => { e.textContent = tripText(+e.dataset.f, home).replace('한 번보다 적게', '1번 미만') })
  $('fast').innerHTML = sec?.home === home ? `<b class="big">오르는 데만 약 ${clock(Math.max(1, minutes(m.floors, home, sec.s)))}</b>한 번에 ${[sec.s >= 60 && `${Math.floor(sec.s / 60)}분`, sec.s % 60 && `${sec.s % 60}초`].filter(Boolean).join(' ')} 걸린 빠르기로 쉬지 않고 오를 때입니다. 평평한 길을 걷는 시간과 쉬는 시간은 따로 더하세요.` : ''
  store.set('home', home); practice()
}
$('dn').onclick = () => { home = Math.max(2, home - 1); steps() }; $('up').onclick = () => { home = Math.min(70, home + 1); steps() }

$('sel').onchange = () => { location.href = `${D.up}m/${$('sel').value}/` }

// 연습표: 가는 날, 지금까지 오른 층수, 오늘 오른 횟수를 이 기기에 적어 둔다
let P = store.get('plan'); if (!P || !D.all.some((x) => x[0] === P.id) || !/^\d{4}-\d\d-\d\d$/.test(P.date) || !Array.isArray(P.log)) P = null
const now = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const done = () => P.log.reduce((a, x) => a + x.f, 0)
function practice() {
  const other = P && P.id !== D.id && D.all.find((x) => x[0] === P.id), mine = P?.id === D.id
  $('mine').hidden = !other
  if (other) { const n = daysTo(now(), P.date); $('mine').href = `${D.up}m/${P.id}/#plan`; $('mine').textContent = `${other[1]} ${n > 0 ? `가는 날까지 ${n}일` : n ? '다녀오셨나요?' : '가는 날입니다'}, 계단 ${Math.min(done(), other[2])}/${other[2]}층` }
  $('days').hidden = mine; $('doing').hidden = !mine
  const N = Math.min(60, Math.ceil(m.floors / (home - 1))), stairs = (f) => { const k = Math.min(N, Math.floor(f / m.floors * N + 1e-9)); $('stairs').replaceChildren(...Array.from({ length: N }, (_, i) => { const b = document.createElement('i'); b.style.height = `${(i + 1) / N * 100}%`; if (i < k) b.className = 'on'; return b })) }
  if (!mine) { stairs(0); $('pt').textContent = `가는 날을 고르면 ${m.floors}층을 하루 몇 번씩 나눠 오르면 되는지 알려 드립니다.`; return }
  const n = daysTo(now(), P.date), f = done(), r = plan(m.floors, home, f, n), today = P.log.filter((x) => x.d === now()).length, low = D.all.filter((x) => x[2] < m.floors).at(-1)
  $('one').hidden = $('cal').hidden = n <= 0 || !r.left; $('undo').hidden = !P.log.length; $('quit').textContent = n < 0 ? '새로 정하기' : '그만하기'
  $('pt').innerHTML = n < 0 ? `${dayText(P.date)}에 가기로 하셨습니다. 다녀오셨다면 아래 「내가 오른 산」에 남겨 두세요.` : n === 0 ? `<b class="big">오늘 가는 날입니다</b>계단으로 ${f}층을 올라 두셨습니다. 날씨와 통제 구간을 확인하고 출발하세요.`
    : !r.left ? `<b class="big">${m.floors}층을 다 올라 두셨습니다</b>${dayText(P.date)}까지 ${n}일 남았습니다.`
    : `<b class="big">${today ? `오늘 ${today}번 올랐습니다` : `하루 ${r.perDay}번씩 오르면 됩니다`}</b>${dayText(P.date)}까지 ${n}일, 집까지 ${r.trips}번 남았습니다.${today ? ` 하루 ${r.perDay}번씩이면 됩니다.` : ''}${r.much ? ` 하루 ${r.perDay}번은 많습니다. 날을 미루${low ? `거나 <a href="${D.up}m/${low[0]}/">${low[1]} ${low[2]}층</a>부터 가` : ''} 보세요.` : ''}`
  stairs(f)
}
const save = () => { store.set('plan', P); practice() }
const climb = () => { P.log.push({ d: now(), f: home - 1 }); store.set('plan', P) }
const start = (date) => { if (!date) return; if (daysTo(now(), date) < 1) { $('ps').textContent = '내일부터의 날짜를 골라 주세요.'; return } P = { id: D.id, date, log: [] }; $('ps').textContent = '이 기기에만 저장됩니다. 쉬엄쉬엄 오르고, 무릎이나 가슴이 아프면 멈추세요.'; save() }
document.querySelectorAll('[data-d]').forEach((b) => { b.onclick = () => start(plus(saturday(now()), b.dataset.d === 'next' ? 7 : 0)) })
$('date').min = plus(now(), 1); $('date').onchange = () => start($('date').value)
$('one').onclick = () => { climb(); practice() }; $('undo').onclick = () => { P.log.pop(); save() }; $('quit').onclick = () => { P = null; save() }
$('cal').onclick = () => {
  const d = (s) => s.replaceAll('-', ''), r = plan(m.floors, home, done(), daysTo(now(), P.date))
  const t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//floors//ko', 'BEGIN:VEVENT', `UID:${P.id}-${d(P.date)}@floors`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${d(P.date)}`, `DTEND;VALUE=DATE:${d(plus(P.date, 1))}`, `SUMMARY:${D.name} 가는 날 (약 ${m.floors}층)`, `DESCRIPTION:전날까지 우리 집 계단 하루 ${r.perDay}번`, `URL:${D.url}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:내일 산에 갑니다', 'TRIGGER:-PT5H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/calendar' })); a.download = `${D.name} 가는 날.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5e3)
  $('ps').textContent = '달력 파일을 받았습니다. 열면 전날 저녁 7시에 알려 주는 일정이 들어갑니다.'
}

let t0 = 0, tick
$('tm').onclick = () => {
  if (!t0) { t0 = Date.now(); $('tm').classList.add('on'); const f = () => { const s = Math.floor((Date.now() - t0) / 1000); $('tm').textContent = `${home}층 도착 (${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')})` }; f(); tick = setInterval(f, 500); $('fast').textContent = ''; $('dn').disabled = $('up').disabled = true; return }
  const s = Math.round((Date.now() - t0) / 1000); clearInterval(tick); t0 = 0; $('tm').classList.remove('on'); $('tm').textContent = '다시 재기'; $('dn').disabled = $('up').disabled = false
  if (s < (home - 1) * 3) { $('fast').textContent = `${s}초는 계단으로 ${home}층까지 오르기에 너무 짧습니다. 1층에서 누르고 ${home}층에서 다시 눌러 주세요.`; return }
  sec = { home, s }; store.set('sec', sec); if (P?.id === D.id) climb(); steps()
}

let on = false
$('tb').onclick = async () => {
  const no = () => { $('ta').textContent = '이 기기에서는 기울기를 읽지 못했습니다. 위 그림으로 견주어 보세요.' }
  try {
    const E = window.DeviceOrientationEvent; if (!E) return no()
    if (E.requestPermission && await E.requestPermission() !== 'granted') return no()
    if (on) return; $('ta').textContent = '휴대폰을 바닥에 눕힌 뒤 윗부분을 천천히 들어 올리세요.'
    let got = false; const goal = Math.round(m.steep)
    setTimeout(() => got || no(), 2500); on = true
    addEventListener('deviceorientation', (e) => { if (e.beta == null) return; got = true; const a = Math.round(Math.abs(e.beta)), d = a - goal; $('ta').textContent = Math.abs(d) <= 1 ? `지금 ${a}도, 바로 이 기울기입니다.` : `지금 ${a}도, ${d < 0 ? '조금 더 들어 올리세요.' : '조금 내려 주세요.'}` })
  } catch { no() }
}
$('share').onclick = async () => {
  const text = D.share
  try { if (navigator.share) await navigator.share({ title: '몇 층짜리 산', text, url: D.url }); else { await navigator.clipboard.writeText(`${text} ${D.url}`); $('share').textContent = '복사했습니다' } } catch (e) { if (e.name !== 'AbortError') $('share').textContent = '주소창의 주소를 복사해 주세요' }
}
document.querySelectorAll('[name=kind]').forEach((r) => { r.onchange = () => { document.querySelectorAll('#list li').forEach((li) => { li.hidden = r.value !== 'all' && !li.dataset.k.split(' ').includes(r.value) }) } })
// 다녀온 산 기록
let went = (store.get('went') ?? []).filter?.((id) => D.all.some((x) => x[0] === id)) ?? []
function log() {
  const on = went.includes(D.id), rows = D.all.filter((x) => went.includes(x[0])), sum = rows.reduce((a, x) => a + x[2], 0)
  $('done').setAttribute('aria-pressed', on); $('done').classList.toggle('on', on); $('done').textContent = on ? `${D.name} 다녀옴 (누르면 취소)` : `${D.name} 다녀왔어요`
  $('log').textContent = rows.length ? `지금까지 산 ${rows.length}곳, 모두 약 ${sum.toLocaleString('ko')}층을 오르셨습니다.` : '다녀온 산을 표시해 두면 오른 층수가 쌓입니다. 이 기기에만 저장됩니다.'
  const max = Math.max(0, ...rows.map((x) => x[2])), nx = rows.length && D.all.find((x) => x[2] > max && !went.includes(x[0]))
  $('next').hidden = !nx; if (nx) { $('next').href = `${D.up}m/${nx[0]}/`; $('next').textContent = `다음은 ${nx[1]}, ${nx[2]}층` }
  document.querySelectorAll('#list li').forEach((li) => li.classList.toggle('went', went.includes(li.dataset.id)))
}
$('done').onclick = () => { went = went.includes(D.id) ? went.filter((x) => x !== D.id) : [...went, D.id]; store.set('went', went); log() }
steps(); log()
// 이번 주 답변이 새로 나왔는지 확인한다. 늦거나 비었거나 실패하면 그대로 알리고, 저장해 둔 답변을 계속 보여 준다
const age = Math.floor((Date.now() - Date.parse(D.week)) / 864e5), kept = `${D.week}에 측정한 답변을 보여 드립니다.${age > 16 ? ` ${Math.floor(age / 7)}주 전 자료입니다.` : ''}`
async function live() {
  const say = (t, again) => { $('live').textContent = t; $('retry').hidden = !again }, stop = new AbortController()
  say('새 답변이 나왔는지 확인하고 있습니다.')
  const slow = setTimeout(() => say(`응답이 늦어지고 있습니다. 그동안 ${kept}`), 3e3), end = setTimeout(() => stop.abort(), 1e4)
  try {
    const r = await fetch('https://raw.githubusercontent.com/mrbyun-bot/ask-again/main/data/mountain.json', { signal: stop.signal }); if (!r.ok) throw r.status
    const c = check(await r.json(), D.week)
    if (c.state === 'empty') return say(`받은 답변이 비어 있어 ${kept}`, true)
    if (c.state === 'same') return say(kept)
    const L = D.all.filter((x) => c.answers.some((a) => calls(x[1], a))); if (!L.length) return say(`새 답변에 정상까지 가는 산이 없어 ${kept}`, true)
    $('now').replaceChildren(...L.flatMap((x, i) => { const a = document.createElement('a'); a.href = `${D.up}m/${x[0]}/`; a.textContent = `${x[1]} ${x[2]}층`; return i ? [', ', a] : [a] })); $('diff')?.remove()
    say(`방금 받은 ${c.week} 측정 답변으로 바꿨습니다.`)
  } catch (e) { say(`${e?.name === 'AbortError' ? '10초 안에 응답이 없어' : '새 답변을 받지 못해'} ${kept}`, true) } finally { clearTimeout(slow); clearTimeout(end) }
}
$('retry').onclick = live; live()
// 처음 열면 등산객이 한 번 올라간다. 만지면 바로 멈춘다
let touched = false
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { touched = true }, { once: true })
if (matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash) move()
else { const t1 = performance.now(), run = (now) => { if (touched) return; const u = Math.min(1, Math.max(0, now - t1) / 2600); go.value = Math.round((u * u * (3 - 2 * u)) * 1000); move(); if (u < 1) requestAnimationFrame(run) }; go.value = 0; move(); requestAnimationFrame(run) }
