import { stepper } from './core.js'

// 휴대폰을 들고 계단을 오르면 걸음을 세어 층수를 어림하고, 한 층마다 창에 불을 켜며 소리로 알려 준다.
// 걸음을 못 읽는 기기에서는 「한 층 올라왔어요」를 누른다. 도착하면 실제 층수로 고치고, 그 값으로 다음 어림을 맞춘다.
export function walker({ $, goal, name, guide, where, before, per, save }) {
  let floor = 1, steps = 0, hand = 0, t0 = 0, last = 0, lock, seen = false, on = false, push
  const speak = (t) => { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; speechSynthesis.speak(u) } catch {} }
  const draw = () => {
    const up = before() + floor - 1
    $('wn').textContent = floor
    $('wl').style.height = `${Math.min(100, up / goal * 100)}%`
    $('wp').textContent = up >= goal ? `${name} 높이를 다 올랐습니다` : `${name} ${goal}층 가운데 ${up}층`
    $('ws').textContent = seen ? `${steps}걸음, 한 층을 ${per()}걸음으로 어림합니다` : '걸음을 읽지 못하면 아래 버튼을 한 층마다 눌러 주세요'
  }
  // 층수를 말하고, 이 높이에서 들려줄 말이 있으면 이어서 말한다
  const rise = () => { floor++; draw(); const up = before() + floor - 1, t = guide.get(up); $('wsay').textContent = t ?? where(up); speak(`${floor}층. ${t ?? (floor % 5 === 0 ? where(up) : '')}`) }
  const motion = (e) => {
    const a = e.accelerationIncludingGravity; if (!on || a?.x == null) return
    if (!seen) { seen = true; draw() }
    if (push(Math.hypot(a.x, a.y, a.z), e.timeStamp)) { steps++; last = Date.now(); while (1 + hand + Math.floor(steps / per()) > floor) rise(); draw() }
  }
  async function open() {
    // 소리와 걸음 읽기는 누른 그 순간에만 허락을 받을 수 있다
    speak('1층에서 출발합니다')
    try { await window.DeviceMotionEvent?.requestPermission?.() } catch {}
    floor = 1; steps = hand = 0; $('wsay').textContent = '한 층 오를 때마다 산길 안내가 나옵니다'; t0 = Date.now(); last = 0; seen = false; on = true; push = stepper()
    $('walking').hidden = false; $('arrive').hidden = true; $('walk').showModal(); draw()
    addEventListener('devicemotion', motion)
    try { lock = await navigator.wakeLock?.request('screen') } catch {}
  }
  const stop = () => { on = false; removeEventListener('devicemotion', motion); lock?.release().catch(() => {}); lock = null; try { speechSynthesis.cancel() } catch {} }
  const close = () => { stop(); if ($('walk').open) $('walk').close() }
  $('wup').onclick = () => { hand++; rise() }
  $('wend').onclick = () => { last = Date.now(); stop(); $('walking').hidden = true; $('arrive').hidden = false; $('af').textContent = `${floor}층` }
  $('am').onclick = () => { floor = Math.max(1, floor - 1); $('af').textContent = `${floor}층` }
  $('ap').onclick = () => { floor = Math.min(120, floor + 1); $('af').textContent = `${floor}층` }
  $('wsave').onclick = () => { close(); if (floor > 1) save({ floors: floor - 1, seconds: Math.round((last - t0) / 1000), steps: hand ? 0 : steps }) }
  $('walk').onclose = stop
  for (const b of document.querySelectorAll('.wx')) b.onclick = close
  return open
}
