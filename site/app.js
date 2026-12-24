import { at, clock, minutes, tripText } from './core.js'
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
  store.set('home', home)
}
$('dn').onclick = () => { home = Math.max(2, home - 1); steps() }; $('up').onclick = () => { home = Math.min(70, home + 1); steps() }

let t0 = 0, tick
$('tm').onclick = () => {
  if (!t0) { t0 = Date.now(); $('tm').classList.add('on'); const f = () => { const s = Math.floor((Date.now() - t0) / 1000); $('tm').textContent = `${home}층 도착 (${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')})` }; f(); tick = setInterval(f, 500); $('fast').textContent = ''; $('dn').disabled = $('up').disabled = true; return }
  const s = Math.round((Date.now() - t0) / 1000); clearInterval(tick); t0 = 0; $('tm').classList.remove('on'); $('tm').textContent = '다시 재기'; $('dn').disabled = $('up').disabled = false
  if (s < (home - 1) * 3) { $('fast').textContent = `${s}초는 계단으로 ${home}층까지 오르기에 너무 짧습니다. 1층에서 누르고 ${home}층에서 다시 눌러 주세요.`; return }
  sec = { home, s }; store.set('sec', sec); steps()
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
// 자료가 2주 넘게 안 바뀌었으면 화면에서 알린다
const age = Math.floor((Date.now() - Date.parse(D.week)) / 864e5)
if (age > 16) { $('old').hidden = false; $('old').textContent = `새 답변을 받지 못해 ${Math.floor(age / 7)}주 전 자료를 보여 드리고 있습니다.` }
// 처음 열면 등산객이 한 번 올라간다. 만지면 바로 멈춘다
let touched = false
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { touched = true }, { once: true })
if (matchMedia('(prefers-reduced-motion: reduce)').matches || location.hash) move()
else { const t1 = performance.now(), run = (now) => { if (touched) return; const u = Math.min(1, Math.max(0, now - t1) / 2600); go.value = Math.round((u * u * (3 - 2 * u)) * 1000); move(); if (u < 1) requestAnimationFrame(run) }; go.value = 0; move(); requestAnimationFrame(run) }
