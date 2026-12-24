"""등산로 지도와 고도 타일로 출발점에서 정상까지 걷는 길과 오르막을 계산한다."""
import gzip, heapq, json, math, sys, os
import numpy as np
from PIL import Image
Z = 14
FLOOR = 2.8  # 아파트 한 층 높이(m), 어림값

def dist(a, b):
    return math.hypot((a[0]-b[0])*111195, (a[1]-b[1])*111195*math.cos(math.radians((a[0]+b[0])/2)))

def mend(v):
    """고도 자료의 빈 구멍(크게 음수)과 그 가장자리를 주변 값으로 메운다."""
    bad = v < -30
    if not bad.any(): return v
    for _ in range(4):
        b = bad.copy(); b[1:] |= bad[:-1]; b[:-1] |= bad[1:]; b[:, 1:] |= bad[:, :-1]; b[:, :-1] |= bad[:, 1:]; bad = b
    v = np.where(bad, np.nan, v)
    while np.isnan(v).any():
        p = np.pad(v, 1, constant_values=np.nan); n = np.stack([p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]])
        ok = ~np.isnan(n); c = ok.sum(0); m = np.where(ok, n, 0).sum(0)/np.maximum(c, 1)
        v = np.where(np.isnan(v) & (c > 0), m, v)
    return v

class Dem:
    def __init__(s, folder): s.f, s.c = folder, {}
    def px(s, x, y):
        k = (x//256, y//256)
        if k not in s.c:
            p = f'{s.f}/{k[0]}_{k[1]}.png'
            a = np.asarray(Image.open(p).convert('RGB')).astype(float) if os.path.exists(p) else None
            s.c[k] = None if a is None else mend(a[..., 0]*256 + a[..., 1] + a[..., 2]/256 - 32768)
        t = s.c[k]
        if t is None: raise KeyError(k)
        return t[y % 256, x % 256]
    def at(s, lat, lon):
        n = 256*2**Z; r = math.radians(lat)
        x = (lon+180)/360*n - .5; y = (1-math.log(math.tan(r)+1/math.cos(r))/math.pi)/2*n - .5
        i, j = int(x), int(y); u, v = x-i, y-j
        return (s.px(i,j)*(1-u)+s.px(i+1,j)*u)*(1-v) + (s.px(i,j+1)*(1-u)+s.px(i+1,j+1)*u)*v

def graph(ways):
    g, pos = {}, {}
    for w in ways:
        # 차도보다 산길·보행로를 조금 더 좋아하게 한다
        k = 1.0 if w['h'] in ('path','footway','steps','pedestrian','track') else 1.25
        for n, p in zip(w['n'], w['g']): pos[n] = p
        for a, b in zip(w['n'], w['n'][1:]):
            d = dist(pos[a], pos[b]); g.setdefault(a, []).append((b, d*k)); g.setdefault(b, []).append((a, d*k))
    return g, pos

def walk(ways, start, peak):
    g, pos = graph(ways)
    seen, comps = set(), []
    for n in g:
        if n in seen: continue
        q, c = [n], []; seen.add(n)
        while q:
            m = q.pop(); c.append(m)
            for o, _ in g[m]:
                if o not in seen: seen.add(o); q.append(o)
        comps.append(c)
    # 출발점과 정상에서 모두 가까운 이어진 길을 고른다
    best = min(comps, key=lambda c: min(dist(pos[n], start) for n in c) + min(dist(pos[n], peak) for n in c))
    s, t = (min(best, key=lambda n: dist(pos[n], q)) for q in (start, peak))
    D, prev, h = {s: 0}, {}, [(0, s)]
    while h:
        d, n = heapq.heappop(h)
        if n == t: break
        if d > D[n]: continue
        for o, w in g[n]:
            if d+w < D.get(o, 1e18): D[o] = d+w; prev[o] = n; heapq.heappush(h, (d+w, o))
    path = [t]
    while path[-1] != s: path.append(prev[path[-1]])
    pts = [pos[n] for n in reversed(path)]
    return pts, dist(pos[s], start), dist(pos[t], peak)

def profile(pts, dem, step=25):
    cum = [0]
    for a, b in zip(pts, pts[1:]): cum.append(cum[-1]+dist(a, b))
    L = cum[-1]; xs = np.linspace(0, L, max(3, round(L/step)+1))
    la = np.interp(xs, cum, [p[0] for p in pts]); lo = np.interp(xs, cum, [p[1] for p in pts])
    e = np.array([dem.at(a, b) for a, b in zip(la, lo)])
    k = 5  # 125m 폭으로 고르게 해 고도 자료의 잔떨림을 줄인다
    e = np.convolve(np.pad(e, k//2, mode='edge'), np.ones(k)/k, 'valid')
    return xs, e

def climb(e, hyst=8):
    """8m 넘게 오르내린 것만 세어 오른 높이를 더한다."""
    up, lo, hi, rising = 0, e[0], e[0], True
    for v in e[1:]:
        if rising:
            if v > hi: hi = v
            elif hi - v > hyst: up += hi-lo; lo = v; rising = False
        else:
            if v < lo: lo = v
            elif v - lo > hyst: hi = v; rising = True
    return up + (hi-lo if rising else 0)

def summary(ways, start, peak, ele, dem):
    pts, ds, dp = walk(ways, start, peak); xs, e = profile(pts, dem)
    w = 8; g = (e[w:]-e[:-w])/(xs[w]-xs[0]) if len(e) > w else np.array([0])
    i = int(g.argmax())
    return dict(km=round(float(xs[-1])/1000, 2), start_m=round(float(e[0])), dem_top=round(float(e.max())), ele=ele,
        net=round(ele-float(e[0])), up=round(float(climb(e))), steep=round(math.degrees(math.atan(g[i])), 1), steep_at=round(float(xs[i])/1000, 2),
        off_start=round(ds), off_peak=round(dp), prof=[[round(float(a)), round(float(b))] for a, b in zip(xs, e)])
