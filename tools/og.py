"""산마다 공유 그림 한 장: 문이 열린 엘리베이터. 먼저 npm run dev"""
import io, json
from PIL import Image
from playwright.sync_api import sync_playwright
CSS = 'body{overflow:hidden}header,#under,#panel,#hint,main,footer,.lead,#mine{display:none!important}#top{height:630px;padding:0!important}#head{padding:20px 44px 14px!important;max-width:none!important}h1{font-size:50px!important}#lift{max-width:none!important;padding:0 44px!important}#car{display:block!important}#shaft{height:374px!important}#over{height:128px!important}#led{height:96px!important;width:315px!important}#tv{font-size:40px!important}.pano a{zoom:1.35;height:32px!important}.leaf{width:12%!important}.leaf.l,.leaf.r{transform:none!important}.leaf .slit{display:none}.pin{display:none}'
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={'width': 1200, 'height': 630}, reduced_motion='reduce')
    for m in json.load(open('data/mountains.json')):
        g.goto(f"http://localhost:4174/floors/m/{m['id']}/"); g.add_style_tag(content=CSS.replace('.pano a{zoom:1.35;height:32px!important}', '.pano a{transform:translateX(-50%) scale(1)!important}').replace('.pin{display:none}', ''))
        g.evaluate("h1=document.querySelector('h1');h1.textContent=JSON.parse(document.getElementById('data').textContent).name+', 걸어 오르면 몇 층?';v=document.getElementById('view');v.scrollLeft=v.dataset.x-v.clientWidth/2"); g.wait_for_timeout(60)
        Image.open(io.BytesIO(g.screenshot())).convert('P', palette=Image.ADAPTIVE, colors=128).save(f"site/og/{m['id']}.png")
