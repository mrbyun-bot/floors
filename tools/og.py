"""산마다 공유 그림을 첫 화면 그대로 찍는다. npm run dev 를 켠 뒤 돌린다."""
import io, json, os
from PIL import Image
from playwright.sync_api import sync_playwright
os.makedirs('site/og', exist_ok=True)
CSS = 'header,h1,.lead,.ctl,main,footer,#mine{display:none!important}main{max-width:none}#wall{height:630px!important;margin:0!important;--tower:170px!important;--side:44px!important}#num{left:48px!important;top:36px!important}#num b{font-size:240px!important}#num span{font-size:76px!important}#where{font-size:34px!important;margin-top:18px!important}#foot{font-size:26px!important;padding:0 44px 18px!important}#man{transform:scale(1.9);transform-origin:50% 100%}.mk{font-size:15px!important}#moon{transform:rotate(18deg) scale(1.8);top:44px!important;right:90px!important}'
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={'width': 1200, 'height': 630}, reduced_motion='reduce')
    for m in json.load(open('data/mountains.json')):
        g.goto(f"http://localhost:4174/floors/m/{m['id']}/"); g.add_style_tag(content=CSS); g.wait_for_timeout(60)
        Image.open(io.BytesIO(g.screenshot())).convert('P', palette=Image.ADAPTIVE, colors=96).save(f"site/og/{m['id']}.png")
