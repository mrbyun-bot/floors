// 오른 층수를 친구에게 보낼 그림 한 장으로 만든다
export async function card({ name, goal, up, gentle, week, url }) {
  const W = 1080, H = 1350, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), x = c.getContext('2d')
  const font = (px, w = 800) => { x.font = `${w} ${px}px "Apple SD Gothic Neo","Noto Sans KR","Malgun Gothic",sans-serif` }
  const box = (color, ...r) => { x.fillStyle = color; x.fillRect(...r) }, say = (t, px, y, color, w) => { font(px, w); x.fillStyle = color; x.fillText(t, 80, y, 660) }
  box('#16323a', 0, 0, W, H); box('#3a6f63', 0, 1130, W, H - 1130)
  const rows = 40, h = 24, top = 1130 - rows * h; box('#0c2027', 780, top - 10, 220, rows * h + 10)
  for (let r = 0; r < rows; r++) for (let k = 0; k < 4; k++) box((r + .5) / rows <= up / goal ? '#f6c65b' : '#35535a', 796 + k * 50, 1130 - (r + 1) * h + 5, 38, h - 8)
  say(name, 76, 190, '#f7ecd2'); say(`${goal}층 가운데`, 52, 270, '#a9c3c0', 400); say(`${up}층`, up > 99 ? 230 : 290, 640, '#f6c65b'); say('우리 집 계단으로 올랐습니다', 46, 740, '#f7ecd2')
  if (gentle) { say(`AI ${gentle}곳은 이 산을 말하며`, 44, 900, '#f7ecd2', 400); say('“완만하다”고 했습니다', 54, 975, '#f7ecd2') }
  say('몇 층짜리 산', 44, 1220, '#ffffff'); say(url.replace('https://', ''), 32, 1270, '#dfece7', 400); say(`AI 답변 출처: GenRank.com, ${week} 측정`, 28, 1312, '#dfece7', 400)
  const blob = await new Promise((r) => c.toBlob(r, 'image/png')); if (!blob) return '그림을 만들지 못했습니다.'
  const file = new File([blob], `${name} ${up}층.png`, { type: 'image/png' })
  try { if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], text: `${name} ${goal}층 가운데 ${up}층을 계단으로 올랐습니다. ${url}` }); return '' } } catch (e) { if (e.name === 'AbortError') return '' }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000)
  return '그림을 내려받았습니다.'
}
