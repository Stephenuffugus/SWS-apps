import asyncio,sys
sys.path.insert(0,'/home/claude/ktest')
from kt import *
from sheets import sheet
async def run(b,W,H):
    pg=await page(b,W,H);fs=[];p=f'V{W}'
    async def shot(n):
        f=f'{p}_{len(fs):02d}_{n}.png';await pg.screenshot(path=f);fs.append(f)
    await shot('whole');await drop(pg,1500);await shot('broken 16')
    await pg.click('#diffBtn') if False else None
    await pg.evaluate(SOLVE);await pg.wait_for_timeout(1300);await shot('dusting');await pg.click('#dustAllBtn');await pg.wait_for_timeout(1900);await shot('done')
    await pg.click('[data-tab=studio]');await pg.click('[data-mode=paint]');await pg.wait_for_timeout(200);await pg.click('[data-tool=stamp]');await pg.evaluate("document.getElementById('studio').scrollTop=0");await shot('paint')
    await pg.click('[data-mode=pick]');await pg.wait_for_timeout(900);await shot('pick')
    await pg.click('[data-mode=photo]');await pg.set_input_files('#phFile','/home/claude/ktest/photo.jpg');await pg.wait_for_timeout(300);await shot('photo')
    await pg.click('[data-tab=shelf]');await pg.wait_for_timeout(400);await shot('shelf')
    await pg.click('.item >> nth=0');await pg.wait_for_timeout(300);await shot('detail')
    # master difficulty at this size
    await pg.click('#dClose');await pg.click('[data-tab=table]');await pg.click('#newBtn') if await pg.is_visible('#newBtn') else None
    await pg.click('#againBtn') if await pg.is_visible('#againBtn') else None
    await pg.click('#diffBtn');await drop(pg,1500);await shot('master 28')
    print(W,H,'errs',pg.errs,'groups',await pg.evaluate('__t.groups.size'))
    # check overlap: any shard centroid under hud
    print(' under hud',await pg.evaluate('''(()=>{const t=__t,top=document.getElementById('hud').getBoundingClientRect().top;let n=0;for(const g of t.groups.values()){for(const id of g.pieces){const p=t.shards[id];for(const v of p.poly){const w=t.toWorld(g,v.x,v.y);if(t.plateY+w.y*t.R>top+6){n++;break}}}}return n})()'''))
    return fs
async def main():
    build()
    async with async_playwright() as p:
        b=await launch(p)
        for W,H in [(360,640),(820,1180),(1280,800)]:
            fs=await run(b,W,H);sheet(fs,f'vp{W}.jpg',cols=6 if W<1000 else 4,w=260 if W<1000 else 380,labels=[f.split('_',2)[2][:-4] for f in fs])
        await b.close()
asyncio.run(main())
