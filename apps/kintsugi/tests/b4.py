import asyncio,sys,math
sys.path.insert(0,'/home/claude/ktest')
from h import *
async def mouse_solve(pg,limit=80):
    n=0
    while await pg.evaluate('__t.phase')=='broken' and n<limit:
        n+=1;await mouse_join(pg)
    return n
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p);pg=await page(b)
        fs=[]
        async def shot(nm):
            f=f'B4_{len(fs):02d}_{nm}.png';await pg.screenshot(path=f);fs.append(f)
        await pg.click('[data-tab=shelf]');await pg.wait_for_timeout(300);await shot('requests empty')
        await pg.click('[data-tab=studio]');await pg.click('[data-mode=pick]');await pg.wait_for_timeout(1500)
        await pg.evaluate("document.getElementById('studio').scrollTop=9999");await pg.wait_for_timeout(200);await shot('gallery locked')
        await pg.click('#gallery button >> nth=17');await pg.wait_for_timeout(150);print('locked card toast:',await pg.inner_text('#toast'))
        await pg.click('[data-mode=paint]');await pg.wait_for_timeout(300);await pg.click('[data-tool=stamp]');await pg.wait_for_timeout(100);await shot('stamps locked')
        await pg.click('#pMore');await pg.wait_for_timeout(100);await pg.click('#pkBody button >> nth=1');await pg.wait_for_timeout(100);await pg.wait_for_timeout(200);await shot('glaze picker locked');await pg.click('#pkClose')
        # 1) real mend on Steady, no hints
        await pg.click('[data-tab=table]');await pg.wait_for_timeout(200)
        await drop(pg,500);n=await mouse_solve(pg);await pg.wait_for_timeout(1400)
        print('solved by mouse',await pg.evaluate('__t.phase'),'moves',n,'hints',await pg.evaluate('__t.mend.hints'))
        await rub_all(pg,1.0);await pg.wait_for_timeout(300)
        if await pg.evaluate('__t.phase')=='dusting': await pg.click('#dustAllBtn')
        await pg.wait_for_timeout(1800)
        print('finish banner:',await pg.inner_text('#finReq'),'| done',await pg.evaluate('__t.ev("stats.done")'))
        await shot('finish banner')
        # 2) ring with the banding wheel
        await pg.click('[data-tab=studio]');await pg.click('[data-mode=paint]');await pg.click('[data-tool=brush]');await pg.click('#pWheel');await pg.wait_for_timeout(100)
        await pg.evaluate("document.getElementById('studio').scrollTop=0")
        cx,cy,r=await pg.eval_on_selector('#pc','e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width*.45]}')
        await pg.mouse.move(cx+r*.6,cy);await pg.mouse.down();await pg.wait_for_timeout(2200);await pg.mouse.up();await pg.wait_for_timeout(200)
        print('ring toast:',await pg.inner_text('#toast'),'| ring',await pg.evaluate('__t.ev("stats.ring")'))
        await shot('ring toast')
        await pg.click('#pWheel')
        # rewards visible now: ginkgo and dragonfly stamps usable
        await pg.click('[data-tool=stamp]');await pg.wait_for_timeout(100)
        await pg.click('#pStamps button >> nth=8');print('dragonfly selected',await pg.evaluate('__t.ev("PS.motif")'))
        await pg.evaluate("document.getElementById('studio').scrollTop=0")
        cx,cy,r=await pg.eval_on_selector('#pc','e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width*.45]}')
        await pg.mouse.move(cx-r*.4,cy-r*.3);await pg.mouse.down();await pg.mouse.up();await pg.click('#pPress')
        await pg.click('#pStamps button >> nth=9');await pg.mouse.move(cx+r*.35,cy+r*.35);await pg.mouse.down();await pg.mouse.up();await pg.click('#pPress')
        await pg.wait_for_timeout(100);await shot('new stamps used')
        # 3) mend the painted piece
        await pg.click('#pDone');await pg.wait_for_timeout(300);await drop(pg,600);await mouse_solve(pg);await pg.wait_for_timeout(1400)
        await pg.click('#dustAllBtn');await pg.wait_for_timeout(1800)
        print('painted banner:',await pg.inner_text('#finReq'))
        await shot('painted banner')
        # rewards unlocked in pickers
        await pg.click('#againBtn');await pg.click('#rowWhole .metalBtn');await pg.wait_for_timeout(200)
        print('platinum locked?',await pg.evaluate("[...document.querySelectorAll('#pkBody .pkSec')[0].querySelectorAll('button')].map(b=>b.classList.contains('locked'))"))
        await shot('seam picker platinum');await pg.click('#pkBody .pkSec >> nth=0 >> button >> nth=5');await pg.click('#pkClose')
        print('metal now',await pg.evaluate('__t.settings.metal'))
        await pg.click('[data-tab=studio]');await pg.click('[data-mode=paint]');await pg.click('#pMore');await pg.wait_for_timeout(100);await pg.click('#pkBody button >> nth=1');await pg.wait_for_timeout(100);await pg.wait_for_timeout(200);await shot('glaze oxblood unlocked')
        await pg.click('#pkBody button >> nth=8');await pg.wait_for_timeout(200);print('base',await pg.evaluate('__t.ev("PS.base")'))
        await pg.click('[data-tab=shelf]');await pg.wait_for_timeout(300);await shot('requests progress')
        await pg.click('#reqMore');await pg.wait_for_timeout(100);await shot('requests all')
        # reload: unlocks persist
        await pg.reload();await pg.wait_for_timeout(600)
        print('after reload done',await pg.evaluate('__t.ev("stats.done")'),'lock dragonfly',await pg.evaluate('__t.ev("lockName(\'stamp\',8)")'))
        print('errs',pg.errs)
        sheet(fs,'b4.jpg',cols=7,w=230)
        await b.close()
asyncio.run(main())
