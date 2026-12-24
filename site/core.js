// 화면과 시험이 함께 쓰는 계산
export const trips = (floors, home) => Math.round((floors / (home - 1)) * 2) / 2
export const tripText = (floors, home) => { const r = trips(floors, home); return r < 1 ? '한 번보다 적게' : r % 1 ? `${Math.floor(r)}번 반` : `${r}번` }
export const minutes = (floors, home, sec) => Math.round((sec / (home - 1)) * floors / 60)
export const clock = (min) => min < 60 ? `${min}분` : `${Math.floor(min / 60)}시간${min % 60 ? ` ${min % 60}분` : ''}`
export function at(p, t) {
  const x = t * p.at(-1)[0]; let i = p.findIndex((q) => q[0] >= x); if (i < 1) i = 1
  const a = p[i - 1], b = p[i], u = (x - a[0]) / (b[0] - a[0] || 1)
  return { km: x / 1000, floor: a[2] + (b[2] - a[2]) * u, i, u }
}
