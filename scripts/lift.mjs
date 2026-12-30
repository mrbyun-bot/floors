import { board, face } from '../site/dots.js'
import { esc, josa } from './lib.mjs'
const PX = 4, H = 420, SKY = 215, UP = 26 // 1도에 가로 4px, 세로는 산이 보이게 6.5배로 키운다
const tint = (km) => { const t = Math.min(1, km / 55), mix = (a, b) => Math.round(a + (b - a) * t); return `rgb(${mix(43, 168)} ${mix(82, 190)} ${mix(74, 200)})` }

// 문이 열리면 보이는 풍경: 그 산 정상에서 둘러본 다른 산의 방향과 능선(data/views.json, tools/view.py)
export const hidden = (v, L) => L.some((n) => n.km < v.km && n.line.some(([a, h], i) => { const e = Math.abs(i / (n.line.length - 1) * 2 - 1); return Math.abs(((a - v.az) % 360 + 540) % 360 - 180) < 1.2 && h - e ** 3 * 170 / UP > v.alt + .12 }))
export function view(m, V, M, up) {
  const L = V[m.id], W = 360 * PX, y = (a) => +(SKY - a * UP).toFixed(1)
  const shape = (v, o) => { const n = v.line.length; return v.line.map(([a, h], i) => { const e = Math.abs(i / (n - 1) * 2 - 1); return `${(a * PX + o).toFixed(0)} ${(y(h) + e ** 3 * 170).toFixed(0)}` }) }
  const hills = L.map((v) => [-W, 0, W].map((o) => { const s = shape(v, o), x0 = parseFloat(s[0]), x1 = parseFloat(s.at(-1)); return x1 < 0 || x0 > W + 400 ? '' : `<path fill="${tint(v.km)}" d="M${x0} ${H}L${s.join('L')}L${x1} ${H}Z"/>` }).join('')).join('')
  // 이름표는 높이 보이는 산부터 놓고, 겹치면 한 줄씩 위로 올린다
  // 우리가 그린 더 가까운 산에 가려진 봉우리에는 이름을 달지 않는다
  const seen = L.filter((v) => !hidden(v, L)), put = [], tags = seen.sort((a, b) => b.alt * 1.2 - b.km / 30 - (a.alt * 1.2 - a.km / 30)).flatMap((v) => {
    const x = v.az * PX, t = M.find((n) => n.id === v.id), w = t.name.length * 15 + 34, top = Math.min(y(v.alt), 250)
    for (let k = 0; k < 4; k++) { const ty = top - 52 - k * 44; if (ty < 8) break; const near = (p) => Math.min(Math.abs(p.x - x), W - Math.abs(p.x - x)) < (p.w + w) / 2 + 4 && Math.abs(p.ty - ty) < 42; if (!put.some(near)) { put.push({ x, ty, w }); return [{ x, ty, top, t, v }] } }
    return []
  })
  const tag = ({ x, ty, top, t, v }, o) => `<a data-ride href="${up}m/${t.id}/" style="left:${(x + o).toFixed(0)}px;top:${ty}px"${o ? ' tabindex="-1" aria-hidden="true"' : ` aria-label="${t.name} ${t.floors}층, ${v.km}km 떨어짐. 이 산으로 가기"`}><b>${t.name}</b> ${t.floors}층</a>`
  const best = tags[0], x = best ? best.x < 130 ? best.x + W : best.x : 300
  const two = (t) => tag(t, 0) + (t.x < 400 ? tag(t, W) : '')
  return `<div id="view" data-x="${x.toFixed(0)}" tabindex="0" role="group" aria-label="${m.name}에서 보이는 산. 옆으로 밀어 둘러봅니다"><div class="pano" style="width:${W + 400}px"><svg viewBox="0 0 ${W + 400} ${H}" preserveAspectRatio="none" aria-hidden="true"><linearGradient id="land" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#b9cdbd"/><stop offset="1" stop-color="#5f8474"/></linearGradient><linearGradient id="mist" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#4c7264" stop-opacity="0"/><stop offset="1" stop-color="#4c7264"/></linearGradient>${L.length ? `<rect y="${SKY + 14}" width="${W + 400}" height="${H}" fill="url(#land)"/>` : ''}${hills}${L.length ? `<rect y="270" width="${W + 400}" height="150" fill="url(#mist)"/><path class="pin" d="${tags.flatMap((t) => [0, W].map((o) => `M${(t.x + o).toFixed(0)} ${t.ty + 30}V${t.top}`)).join('')}"/>` : `<rect y="${SKY + 22}" width="${W + 400}" height="${H}" fill="#6f9fb0"/>`}</svg>${tags.map(two).join('')}${L.length ? '' : '<p class="sea" style="left:210px">90km 안에 다른 산이 없습니다. 바다입니다.</p>'}</div></div><p id="hint">${L.length ? '옆으로 밀어 둘러보세요' : ''}</p>`
}
export const stone = (m) => `<div id="stone" aria-hidden="true"><svg viewBox="0 0 120 150" preserveAspectRatio="none"><path fill="#8d918b" d="M14 150L8 96L20 40L44 12L78 6L104 34L114 92L108 150Z"/><path fill="#a6aaa3" d="M14 150L8 96L20 40L44 12L52 60L40 150Z"/></svg><b>${m.name}</b><span>${m.ele.toLocaleString('ko')}m</span></div>`
const key = (m, cur, up, small = '') => `<a data-ride data-id="${m.id}" href="${up}m/${m.id}/"${m === cur ? ' aria-current="page"' : ''}><i>${m.floors}</i><span>${m.name}</span>${small}</a>`
export const panel = (L, m, up, n) => `<nav id="panel" aria-label="층 버튼"><a class="wk" href="#week">이번 주 AI가 꼽은 산</a>${[...L].sort((a, b) => b.floors - a.floors).map((x) => key(x, m, up)).join('')}<a class="more" href="#all">${n}곳 모두</a></nav>`
export { key }
const T = [[89, '63빌딩'], [198, '롯데월드타워']]
export function tall(f) {
  const [h, n] = f < 170 ? T[0] : T[1], r = f / h
  return r < .93 ? `${n} 높이의 ${Math.round(r * 100)}%` : r <= 1.07 ? `${n} 꼭대기와 비슷한 높이` : `${n}의 ${r.toFixed(1)}배 높이`
}
export const lift = (m, V, M, L, up, first) => `<div id="lift"><div id="over">${board(face(m.floors))}<p id="tv" role="status">${esc(first)}</p></div>
<div id="car"><div id="shaft">${view(m, V, M, up)}${stone(m)}<div class="leaf l"><span class="slit"><i></i></span></div><div class="leaf r"><span class="slit"><i></i></span></div><p id="plate" aria-hidden="true"></p></div>${panel(L, m, up, M.length)}</div><div id="sill"></div></div>
<div id="under"><p class="cap"><b>${josa(m.name, '은', '는')} ${m.floors}층입니다.</b> ${esc(m.start)}에서 ${m.top === '정상' ? '정상' : m.top}까지 걸어 오르는 높이를 아파트로 세면 ${tall(m.floors)}입니다.</p><div class="notice"><p>실제 산에는 엘리베이터가 없습니다</p><button class="btn exit" id="walkgo">계단으로 가기</button></div><button class="btn" id="send">친구 태워 보내기</button></div>`
