import asyncio,sys,base64
sys.path.insert(0,'/home/claude/ktest')
from h import *
# usage: look.py <srcfile> <prefix> [card]
SRC=sys.argv[1];PRE=sys.argv[2];CARD=int(sys.argv[3]) if len(sys.argv)>3 else 1
async def main():
    out=f'/home/claude/ktest/{PRE}_t.html';build(SRC,out)
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b,390,844,url=out);fs=[]
        async def shot(n):
            f=f'{PRE}_{len(fs):02d}_{n}.png';await pg.screenshot(path=f);fs.append(f)
        for c in [4,12,5]:
            await pg.evaluate(f'__t.loadPiece(__t.newPieceFromCard({c}))');await drop(pg,300);await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300);await pg.evaluate('__t.finishDust()');await pg.wait_for_timeout(50)
        await pg.evaluate(f'__t.loadPiece(__t.newPieceFromCard({CARD}))');await pg.wait_for_timeout(300);await shot('whole')
        await pg.evaluate("Math.random=(function(){let s=7;return ()=>{s=(s*16807)%2147483647;return s/2147483647}})()")
        await drop(pg,900);await pg.wait_for_timeout(300);await shot('broken')
        await pg.evaluate('''(()=>{const t=__t;const ids=[...t.groups.keys()];ids.slice(0,Math.ceil(ids.length*.5)).forEach(id=>{const g=t.groups.get(id);if(g){g.x=0;g.y=0;g.a=0;t.trySnap(g)}})})()''')
        await pg.wait_for_timeout(1200);await shot('lacquer')
        await pg.evaluate(SOLVE);await pg.wait_for_timeout(1500);await rub_all(pg,.45);await pg.wait_for_timeout(100);await shot('dusting')
        await pg.click('#dustAllBtn');await pg.wait_for_timeout(2400);await shot('done')
        await pg.click('#keepBtn');await pg.wait_for_timeout(500)
        src=await pg.evaluate("document.getElementById('shot').src");open(f'{PRE}_picture.jpg','wb').write(base64.b64decode(src.split(',')[1]));await pg.click('#closeSheet')
        await pg.click('[data-tab=shelf]');await pg.wait_for_timeout(600);await pg.evaluate("document.getElementById('shelf').scrollTop=360");await pg.wait_for_timeout(100);await shot('shelf')
        await pg.click('.item >> nth=0');await pg.wait_for_timeout(300);await shot('detail');await pg.click('#dClose')
        await pg.click('[data-tab=studio]');await pg.click('[data-mode=paint]');await pg.wait_for_timeout(300)
        await pg.evaluate("document.getElementById('studio').scrollTop=0")
        cx,cy,r=await pg.eval_on_selector('#pc','e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width*.45]}')
        await pg.mouse.move(cx-r*.6,cy+r*.1);await pg.mouse.down()
        for q in range(24): await pg.mouse.move(cx-r*.6+q*r*.05,cy+r*.1-q*3+ (q*q)*.25);await pg.wait_for_timeout(14)
        await pg.mouse.up();await pg.click('[data-tool=stamp]');await pg.mouse.move(cx+r*.3,cy+r*.35);await pg.mouse.down();await pg.mouse.up();await pg.click('#pPress')
        await shot('paint')
        print(PRE,'errs',pg.errs)
        await b.close()
asyncio.run(main())
