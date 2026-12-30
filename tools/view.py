"""정상마다 다른 산이 어느 쪽에 어떤 모양으로 보이는지 고도 자료로 계산해 data/views.json을 만든다.
python3 tools/view.py 자료폴더 ...
받아 둔 산 둘레의 고도만 쓴다. 그 사이를 가리는 땅과 건물, 날씨는 넣지 않았다."""
import json, math, os, sys
import numpy as np
from PIL import Image
import route
Z, R, FAR = 14, 6371000, 90000
N = 256 * 2**Z
tiles, tops = {}, {}
M = {m['name']: m for m in json.load(open('data/mountains.json'))}
for g in sys.argv[1:]:
    for f in os.listdir(g):
        if f.endswith('.png'):
            a = np.asarray(Image.open(f'{g}/{f}').convert('RGB')).astype(float)
            x, y = map(int, f[:-4].split('_')); tiles[x, y] = route.mend(a[..., 0]*256 + a[..., 1] + a[..., 2]/256 - 32768).astype('float32')
    for k, v in json.load(open(f'{g}/index.json')).items():
        if k in M and v.get('best'): tops[k] = (v['best']['p']['lat'], v['best']['p']['lon'])
assert set(tops) == set(M), set(M) - set(tops)

def height(lat, lon):
    x = ((lon + 180) / 360 * N).astype(int); r = np.radians(lat); y = ((1 - np.log(np.tan(r) + 1/np.cos(r)) / math.pi) / 2 * N).astype(int)
    out = np.full(lat.shape, np.nan)
    for k in {*zip((x // 256).ravel().tolist(), (y // 256).ravel().tolist())}:
        if k in tiles: q = (x // 256 == k[0]) & (y // 256 == k[1]); out[q] = tiles[k][y[q] % 256, x[q] % 256]
    return out

def go(p, q):
    a, b, c, d = map(math.radians, (*p, *q))
    az = math.degrees(math.atan2(math.sin(d-b)*math.cos(c), math.cos(a)*math.sin(c) - math.sin(a)*math.cos(c)*math.cos(d-b))) % 360
    return az, 2*R*math.asin(math.sqrt(math.sin((c-a)/2)**2 + math.cos(a)*math.cos(c)*math.sin((d-b)/2)**2))

out = {}
for k, m in M.items():
    p, eye, L = tops[k], m['ele'] + 1.6, []
    for o, t in M.items():
        if o == k: continue
        az, d = go(p, tops[o])
        if d > FAR: continue
        # 그 산 둘레 2.6km를 방향마다 훑어 가장 높이 보이는 각도를 찾는다
        half = min(40, math.degrees(math.atan(2600 / d))); A = np.linspace(az - half, az + half, 41); D = np.arange(max(400, d - 2600), d + 2600, 30.)
        a, s = np.meshgrid(np.radians(A), D, indexing='ij'); la, lo = math.radians(p[0]), math.radians(p[1])
        lat = np.arcsin(np.sin(la)*np.cos(s/R) + np.cos(la)*np.sin(s/R)*np.cos(a)); lon = lo + np.arctan2(np.sin(a)*np.sin(s/R)*np.cos(la), np.cos(s/R) - np.sin(la)*np.sin(lat))
        up = np.degrees(np.arctan((height(np.degrees(lat), np.degrees(lon)) - eye - s*s/(2*R)*.87) / s))
        ok = ~np.isnan(up).all(1); y = np.where(ok, np.nanmax(np.where(np.isnan(up), -99, up), 1), np.nan)
        L.append(dict(id=t['id'], az=round(az, 1), km=round(d/1000, 1), alt=round(math.degrees(math.atan((t['ele'] - eye - d*d/(2*R)*.87)/d)), 2), line=[[round(float(u), 1), round(float(v), 2)] for u, v, w in zip(A, y, ok) if w]))
    L.sort(key=lambda v: -v['km']); out[m['id']] = L
json.dump(out, open('data/views.json', 'w'), separators=(',', ':'))
print({k: [(v['id'], v['km'], v['alt'], len(v['line'])) for v in out[k]][-4:] for k in ('achasan', 'seoraksan', 'juwangsan')}, os.path.getsize('data/views.json'))
