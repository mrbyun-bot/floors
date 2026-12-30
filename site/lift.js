import { face, lit } from './dots.js'

// 산으로 가는 엘리베이터. 층 버튼을 누르면 문이 닫히고, 그 산의 층수까지 실제 차이만큼 올라가거나 내려간 뒤 문이 열린다.
// 올라가는 동안 다음 산의 페이지를 받아 두었다가, 문이 닫힌 사이에 안의 내용을 바꾼다. 그래서 산마다 주소가 따로 있어도 끊기지 않는다.
const $ = (i) => document.getElementById(i), wait = (ms) => new Promise((r) => setTimeout(r, ms)), calm = matchMedia('(prefers-reduced-motion: reduce)')
const PASS = [[20, '20층 아파트 옥상'], [89, '63빌딩 꼭대기'], [118, '에펠탑 꼭대기'], [198, '롯데월드타워 꼭대기'], [296, '부르즈 할리파 꼭대기']]
let sound = true, ctx, busy = false, floor
try { sound = localStorage.getItem('floors-sound') !== 'off' } catch {}

function tone(hz, start, long, loud = .16, type = 'sine') {
  if (!sound) return
  try {
    ctx ??= new AudioContext(); if (ctx.state === 'suspended') ctx.resume()
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start; o.type = type; o.frequency.value = hz
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(loud, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + long); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + long)
  } catch {}
}
const say = (t) => { if (!sound) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.rate = 1.1; speechSynthesis.speak(u) } catch {} }
const show = (f, way) => { document.querySelector('#led .on').setAttribute('d', lit(face(Math.round(f), way))) }
const tv = (t) => { $('tv').textContent = t }
const rest = (doc) => { $('tv').innerHTML = doc.getElementById('tv').innerHTML }

// 문 창으로 층이 지나가고, 높은 건물 꼭대기를 지날 때 이름을 띄운다
function run(from, to, lines) {
  const way = to > from ? '^' : 'v', long = Math.min(6500, 2600 + Math.abs(to - from) * 12), t0 = performance.now(), slits = document.querySelectorAll('.slit i')
  let last = from, plate = 0
  return new Promise((done) => {
    const step = (now) => {
      const u = Math.min(1, (now - t0) / long), e = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, f = from + (to - from) * e
      show(f, way); for (const s of slits) s.style.transform = `translateY(${(f * 46) % 92}px)`
      const hit = PASS.find(([p]) => (last < p && f >= p) || (last > p && f <= p)); if (hit) { $('plate').textContent = `${hit[1]} 높이`; $('plate').classList.add('on'); plate = now + 1100 }
      if (plate && now > plate) { $('plate').classList.remove('on'); plate = 0 }
      if (lines.length) tv(lines[Math.min(lines.length - 1, Math.floor(u * lines.length))])
      last = f; if (u < 1) requestAnimationFrame(step); else { $('plate').classList.remove('on'); done() }
    }
    requestAnimationFrame(step)
  })
}
const quotes = (D) => [`${D.name} ${D.m.floors > floor ? '올라갑니다' : '내려갑니다'}`, ...D.quotes.slice(0, 2)]
const read = (doc) => JSON.parse(doc.getElementById('data').textContent)

async function ride(href) {
  if (busy) return
  if (calm.matches) { location.href = href; return }
  busy = true; const old = read(document), same = new URL(href, location).pathname === location.pathname
  tone(880, 0, .09, .08, 'triangle'); $('lift').classList.add('shut'); tv('문이 닫힙니다'); scrollTo({ top: 0, behavior: 'smooth' })
  // 3초가 넘으면 기다리는 중이라고 알리고, 8초가 넘거나 끊기면 문을 다시 열고 까닭을 적는다
  const back = $('tv').innerHTML, slow = setTimeout(() => tv('응답이 늦습니다\n조금만 기다려 주세요'), 3000)
  try {
    const [doc] = await Promise.all([same ? null : fetch(href, { signal: AbortSignal.timeout(8000) }).then(async (r) => { if (!r.ok) throw r.status; return new DOMParser().parseFromString(await r.text(), 'text/html') }), wait(950)]); clearTimeout(slow)
    const D = doc ? read(doc) : old; floor = same ? 1 : old.m.floors
    for (const a of document.querySelectorAll('#panel a[data-id]')) a.toggleAttribute('aria-current', a.dataset.id === D.id)
    say(D.m.floors > floor ? '올라갑니다' : '내려갑니다'); await run(floor, D.m.floors, quotes(D))
    if (doc) {
      for (const id of ['data', 'view', 'stone', 'panel', 'head', 'under']) $(id).replaceWith(doc.getElementById(id))
      document.querySelector('main').replaceWith(doc.querySelector('main')); document.title = doc.title; history.pushState({}, '', href); $('sel').value = D.id
      dispatchEvent(new Event('floor'))
    }
    await open(D, () => doc ? rest(doc) : ($('tv').innerHTML = back))
  } catch (e) {
    clearTimeout(slow); console.warn(e); show(old.m.floors); $('lift').classList.remove('shut'); tv(`${navigator.onLine ? '불러오지 못했습니다' : '인터넷이 끊겼습니다'}\n다시 눌러 주세요`)
    for (const a of document.querySelectorAll('#panel a[data-id]')) a.toggleAttribute('aria-current', a.dataset.id === old.id)
    $('sel').value = old.id
  } finally { busy = false }
}
async function open(D, back) {
  show(D.m.floors); tone(784, 0, .9); tone(622, .28, 1.3); back(); await wait(420); face_(); $('lift').classList.remove('shut'); say(`${D.m.floors}층, ${D.name}입니다`)
}
// 문이 열리면 가장 잘 보이는 산 쪽을 본다
const face_ = () => { const v = $('view'), x = +v.dataset.x - v.clientWidth / 2; v.scrollLeft = x; v.onscroll = () => { if (Math.abs(v.scrollLeft - x) > 30) $('hint').classList.add('gone') } }

addEventListener('click', (e) => {
  const a = e.target.closest('a[data-ride]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return
  e.preventDefault(); if (!moved) ride(a.href)
})
// 마우스로도 풍경을 밀어 둘러본다
let grab, moved = false
addEventListener('pointerdown', (e) => { moved = false; const v = e.target.closest('#view'); if (v && e.pointerType === 'mouse') grab = { v, x: e.clientX, s: v.scrollLeft } })
addEventListener('pointermove', (e) => { if (!grab) return; if (Math.abs(e.clientX - grab.x) > 4) moved = true; grab.v.scrollLeft = grab.s - (e.clientX - grab.x) })
addEventListener('pointerup', () => { grab = null })
addEventListener('dragstart', (e) => { if (e.target.closest('#view')) e.preventDefault() })
addEventListener('popstate', () => location.reload())
$('sel').onchange = () => ride(document.querySelector(`#panel a[data-id="${$('sel').value}"], #all a[data-id="${$('sel').value}"]`).href)
const mute = () => { $('mute').textContent = sound ? '소리 켜짐' : '소리 꺼짐'; $('mute').setAttribute('aria-pressed', sound) }
$('mute').onclick = () => { sound = !sound; mute(); try { localStorage.setItem('floors-sound', sound ? 'on' : 'off'); if (!sound) speechSynthesis.cancel() } catch {} }
mute(); face_()
// 친구가 보낸 주소(#ride)로 열면 문이 닫힌 채 1층에서 출발한다
if (location.hash === '#ride' && !calm.matches) {
  const D = read(document), quiet = $('tv').innerHTML; busy = true; floor = 1; show(1); $('lift').classList.add('shut'); document.documentElement.classList.remove('wait'); tv(`친구가 ${D.name} 버튼을 눌렀습니다`)
  await wait(1500); await run(1, D.m.floors, quotes(D)); await open(D, () => { $('tv').innerHTML = quiet }); busy = false
}
