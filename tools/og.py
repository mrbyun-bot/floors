"""산마다 공유 그림을 만든다. 먼저 npm run build 와 npm run dev 가 필요하다."""
import json, os
from playwright.sync_api import sync_playwright
os.makedirs('site/og', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={'width':1200,'height':630})
    for m in json.load(open('data/mountains.json')):
        L=m['p'][-1][0]; B=m['p'][0][1]; hi=max(q[1]-B for q in m['p'])
        d='M0 630L'+'L'.join(f"{q[0]/L*1200:.0f} {560-max(0,q[1]-B)/hi*330:.0f}" for q in m['p'])+'L1200 630Z'
        g.set_content(f'''<body style="margin:0;background:#eef0ec;font-family:'Noto Sans KR','Noto Sans CJK KR',sans-serif;color:#234a41"><svg width=1200 height=630 style="position:absolute"><path fill="#3f6f63" d="{d}"/></svg><div style="position:absolute;left:60px;top:36px;font-size:44px;font-weight:700;color:#1c2421">{m['name']}, {m['start']}에서</div><div style="position:absolute;left:52px;top:80px;font-size:230px;font-weight:800;letter-spacing:-10px;line-height:1.15">{m['floors']}<span style="font-size:80px;letter-spacing:0">층</span></div><div style="position:absolute;left:60px;bottom:26px;font-size:32px;color:#fff">몇 층짜리 산</div></body>''')
        g.screenshot(path=f"site/og/{m['id']}.png")
