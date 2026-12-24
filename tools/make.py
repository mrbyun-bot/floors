"""등산로와 고도 자료 폴더들에서 data/mountains.json을 만든다. python3 tools/make.py 자료폴더 ..."""
import gzip, json, os, sys
import route
FL = 2.8
ID = dict(아차산='achasan',용마산='yongmasan',인왕산='inwangsan',안산='ansan',남산='namsan',청계산='cheonggyesan',관악산='gwanaksan',수락산='suraksan',불암산='buramsan',사패산='sapaesan',북한산='bukhansan',도봉산='dobongsan',검단산='geomdansan',예봉산='yebongsan',운길산='ungilsan',천마산='cheonmasan',소요산='soyosan',계양산='gyeyangsan',대모산='daemosan',삼성산='samseongsan',설악산='seoraksan',한라산='hallasan',지리산='jirisan',덕유산='deogyusan',태백산='taebaeksan',소백산='sobaeksan',계방산='gyebangsan',선자령='seonjaryeong',내장산='naejangsan',오대산='odaesan',주왕산='juwangsan',계룡산='gyeryongsan',속리산='songnisan')
TOP = dict(아차산='정상',용마산='정상',인왕산='정상',안산='봉수대',남산='정상',청계산='매봉',관악산='정상',북한산='백운대',도봉산='신선대',설악산='대청봉',한라산='동릉 정상',지리산='천왕봉',덕유산='향적봉',태백산='장군봉',소백산='비로봉',내장산='신선봉',오대산='비로봉',주왕산='주봉',계룡산='관음봉',속리산='문장대')
FROM = dict(설악산='오색 남설악탐방지원센터',한라산='성판악',지리산='중산리',덕유산='곤돌라 내리는 설천봉',태백산='유일사 입구',소백산='천동탐방지원센터',계방산='계방산주차장',선자령='대관령휴게소',내장산='내장산 탐방안내소',오대산='상원탐방지원센터',주왕산='상의탐방지원센터',계룡산='동학사탐방지원센터',속리산='법주사탐방지원센터')
out = []
for G in sys.argv[1:]:
    dem = route.Dem(G)
    for k, v in json.load(open(G+'/index.json')).items():
        f = f'{G}/{k}.json.gz'
        if not os.path.exists(f) or not v.get('ways'): print('없음', k); continue
        b = v['best']; w = json.load(gzip.open(f)); P = (b['p']['lat'], b['p']['lon'])
        ele = float(b['p'].get('ele') or 1933)
        r = route.summary(w, (b['s']['lat'], b['s']['lon']), P, ele, dem); p = r['prof']; tot = max(r['net'], r['up'])
        c = [0]
        for (a, y), (x, z) in zip(p, p[1:]): c.append(c[-1]+max(0, z-y))
        assert r['up'] < r['net']*1.6 and r['steep'] < 45 and abs(dem.at(*P)-ele) < 60, (k, r['up'], r['net'], r['steep'])
        s = tot/c[-1]; n = max(1, round(len(p)/110)); ix = sorted(set(range(0, len(p), n)) | {len(p)-1})
        m = dict(id=ID[k], name=k, start=FROM.get(k) or b['s']['name']+'역', metro=k not in FROM, top=TOP.get(k, '정상'), ele=round(ele), base=r['start_m'], km=r['km'], up=tot, floors=round(tot/FL), steep=r['steep'], steepAt=r['steep_at'], lat=[round(b['s']['lat'], 5), round(b['s']['lon'], 5)], p=[[p[i][0], p[i][1], round(c[i]*s/FL, 1)] for i in ix])
        out.append(m)
        print(f"{k} {m['start']}({r['start_m']}m) → {m['top']} {ele:.0f}(자료 {dem.at(*P):.0f}) {m['km']}km 차{r['net']} 누적{r['up']} {m['floors']}층 {m['steep']}도 어긋남 {r['off_start']}/{r['off_peak']}")
json.dump(sorted(out, key=lambda m: m['floors']), open('data/mountains.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(out), os.path.getsize('data/mountains.json'))
