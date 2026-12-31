import { tripText } from '../site/core.js'
import { board, face } from '../site/dots.js'
import { esc, josa } from './lib.mjs'
const PX = 4, H = 450, SKY = 225, UP = 26 // 1도에 가로 4px, 세로는 산이 보이게 6.5배로 키운다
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
  return `<div id="view" data-x="${x.toFixed(0)}" tabindex="0" role="group" aria-label="${m.name}에서 보이는 산. 옆으로 밀어 둘러봅니다"><div class="pano" style="width:${W + 400}px"><svg viewBox="0 0 ${W + 400} ${H}" preserveAspectRatio="none" aria-hidden="true"><linearGradient id="land" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#b9cdbd"/><stop offset="1" stop-color="#5f8474"/></linearGradient><linearGradient id="mist" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#4c7264" stop-opacity="0"/><stop offset="1" stop-color="#4c7264"/></linearGradient>${L.length ? `<rect y="${SKY + 14}" width="${W + 400}" height="${H}" fill="url(#land)"/>` : ''}${hills}${L.length ? `<rect y="270" width="${W + 400}" height="180" fill="url(#mist)"/><path class="pin" d="${tags.flatMap((t) => [0, W].map((o) => `M${(t.x + o).toFixed(0)} ${t.ty + 30}V${t.top}`)).join('')}"/>` : `<rect y="${SKY + 22}" width="${W + 400}" height="${H}" fill="#6f9fb0"/>`}</svg>${tags.map(two).join('')}${L.length ? '' : '<p class="sea" style="left:210px">이 ${M.length}곳 가운데 90km 안에 있는 산이 없습니다.</p>'}</div></div><p id="hint">${L.length ? '옆으로 밀어 둘러보세요' : ''}</p>`
}
export const stone = (m) => `<div id="stone" aria-hidden="true"><svg viewBox="0 0 120 150" preserveAspectRatio="none"><path fill="#8d918b" d="M14 150L8 96L20 40L44 12L78 6L104 34L114 92L108 150Z"/><path fill="#a6aaa3" d="M14 150L8 96L20 40L44 12L52 60L40 150Z"/></svg><b>${m.name}</b><span>${m.ele.toLocaleString('ko')}m</span></div>`
const key = (m, cur, up, small = '', tag = '') => `<a data-ride data-id="${m.id}" href="${up}m/${m.id}/"${m === cur ? ' aria-current="page"' : ''}>${tag}<i>${m.floors}</i><span>${m.name}</span>${small}</a>`
export const panel = (L, m, up, n, fresh = []) => `<nav id="panel" aria-label="층 버튼"><p class="wk"><b>산을 눌러 보세요</b><a href="#week">이번 주 AI가 꼽은 산</a></p>${[...L].sort((a, b) => b.floors - a.floors).map((x) => key(x, m, up, '', fresh.includes(x) ? '<em>새로</em>' : '')).join('')}<a class="more" href="#all">${n}곳 모두</a></nav>`
export { key }
const T = [[89, '63빌딩'], [198, '롯데월드타워']]
export function tall(f) {
  const [h, n] = f < 170 ? T[0] : T[1], r = f / h
  return r < .93 ? `${n} 높이의 ${Math.round(r * 100)}%` : r <= 1.07 ? `${n} 꼭대기와 비슷한 높이` : `${n}의 ${r.toFixed(1)}배 높이`
}
const day = (w) => `${+w.slice(5, 7)}월 ${+w.slice(8)}일`
// 이번 주 AI 답변에서 이 산을 몇 곳이 꼽았는지. 초보 질문에 없으면 가장 많이 꼽힌 질문을 쓴다
export function picked(m, first) {
  const q = m.said.find((x) => x.slug === first.slug) ?? [...m.said].sort((a, b) => b.by.length - a.by.length)[0]
  if (!q) return '이번 주에는 꼽은 AI가 없지만, 걸어 오르면'
  return `AI ${q.n}곳 중 <a href="https://www.genrank.com/ko-kr/q/${q.slug}">${q.by.length}곳이 ${q.slug === first.slug ? '초보에게 권한 산' : '꼽은 산'}</a>인데, 걸어 오르면`
}
export const tvHtml = (t) => `${esc(t.text)}${t.slug ? ` <a href="https://www.genrank.com/ko-kr/q/${t.slug}">답변 보기</a>` : ''}`
export const lift = (m, V, M, L, up, tv, { fresh, week, first }) => `<div id="lift"><div id="over">${board(face(m.floors))}<p id="tv" role="status">${tvHtml(tv)}</p></div>
<div id="car"><div id="shaft">${view(m, V, M, up)}${stone(m)}<div class="leaf l"><span class="slit"><i></i></span></div><div class="leaf r"><span class="slit"><i></i></span></div><p id="plate" aria-hidden="true"></p></div>${panel(L, m, up, M.length, fresh)}</div><div id="sill"></div></div>
<div id="under"><p class="mytrip"><a href="#plan">우리 집 <span class="hm">15층</span> 계단이면 <b data-f="${m.floors}">${tripText(m.floors, 15)}</b>. 오를 날 고르기</a></p><p class="cap"><b>${josa(m.name, '은', '는')} ${m.floors}층입니다.</b> ${picked(m, first)} ${tall(m.floors)}입니다.</p><p class="fresh" data-live>${day(week)}에 측정한 AI 답변입니다.</p><div class="notice"><p>실제 산에는 엘리베이터가 없습니다</p><button class="btn exit" id="walkgo">계단으로 가기</button></div><button class="btn" id="send">친구 태워 보내기</button></div>`
