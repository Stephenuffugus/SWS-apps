import asyncio,sys,json
sys.path.insert(0,'/home/claude/ktest')
from h import *
V10='/home/claude/ktest/v10t.html'
async def main():
    build('/home/claude/ktest/v1.0.html',V10)
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b,url=V10)
        # settings: seal, metal silver
        await pg.click('[data-tab=shelf]');await pg.fill('#sealIn','ab');await pg.click('#sealSave')
        await pg.click('[data-tab=table]')
        for i in [0,3,9]:
            await pg.evaluate(f'__t.loadPiece(__t.newPieceFromCard({i}))');await drop(pg,500)
            await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300);await pg.evaluate('__t.finishDust()');await pg.wait_for_timeout(100)
        # break the last one again in silver
        await pg.click('#againBtn');await pg.click('.metalBtn >> nth=0');await drop(pg,600);await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300);await pg.evaluate('__t.finishDust()')
        # painted piece
        await pg.click('[data-tab=studio]');await pg.click('[data-mode=paint]');await pg.wait_for_timeout(200)
        await pg.evaluate("document.getElementById('studio').scrollTop=0")
        cx,cy,r=await pg.eval_on_selector('#pc','e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width*.45]}')
        await pg.mouse.move(cx-r*.5,cy);await pg.mouse.down()
        for q in range(20): await pg.mouse.move(cx-r*.5+q*r*.05,cy-q*3);await pg.wait_for_timeout(10)
        await pg.mouse.up()
        await pg.click('[data-tool=stamp]');await pg.mouse.move(cx+r*.3,cy+r*.3);await pg.mouse.down();await pg.mouse.up()
        await pg.click('#pDone');await pg.wait_for_timeout(300);await drop(pg,500);await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300);await pg.evaluate('__t.finishDust()')
        # daily
        await pg.evaluate("__t.ev('openDaily()')");await drop(pg,400);await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300);await pg.evaluate('__t.finishDust()')
        # a draft in the studio
        await pg.click('[data-tab=studio]');await pg.click('[data-mode=paint]');await pg.click('[data-tool=brush]');await pg.wait_for_timeout(200)
        cx,cy,r=await pg.eval_on_selector('#pc','e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width*.45]}')
        await pg.mouse.move(cx,cy+r*.3);await pg.mouse.down()
        for q in range(15): await pg.mouse.move(cx+q*6,cy+r*.3-q*2);await pg.wait_for_timeout(10)
        await pg.mouse.up();await pg.wait_for_timeout(400)
        # mid mend session
        await pg.click('[data-tab=table]');await pg.evaluate('__t.loadPiece(__t.newPieceFromCard(5))');await drop(pg,700)
        await pg.evaluate('''(()=>{const t=__t;const ids=[...t.groups.keys()].slice(0,4);ids.forEach(id=>{const g=t.groups.get(id);if(g){g.x=0;g.y=0;g.a=0;t.trySnap(g)}})})()''')
        await pg.wait_for_timeout(500)
        mid=await dump(pg)
        info=await pg.evaluate('({groups:[...__t.groups.values()].map(g=>[g.pieces.slice().sort((a,b)=>a-b),+g.x.toFixed(3),+g.y.toFixed(3),+g.a.toFixed(3)]),frac:__t.mend.frac,shelf:__t.shelf.length,hints:__t.mend.hints})')
        json.dump({'store':mid,'info':info},open('/home/claude/ktest/v10_mid.json','w'))
        await pg.screenshot(path='/home/claude/ktest/v10_mid.png')
        # mid dusting session
        await pg.evaluate(SOLVE);await pg.wait_for_timeout(1400);await rub_all(pg,.4);await pg.wait_for_timeout(300)
        dust=await dump(pg);pr=await pg.evaluate('__t.dustProgress()')
        json.dump({'store':dust,'info':{'progress':pr}},open('/home/claude/ktest/v10_dust.json','w'))
        await pg.screenshot(path='/home/claude/ktest/v10_dust.png')
        print('shelf',info['shelf'],'groups',len(info['groups']),'dust',round(pr,3),'errs',pg.errs)
        await b.close()
asyncio.run(main())
